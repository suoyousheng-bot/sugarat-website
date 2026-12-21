//! A browser phone joins the ESP32's SoftAP. Reuse the simulator's forwarding
//! TCP stack with one in-memory HTTP connection, addressed only to the DHCP server.
use super::{bytes, text, Emu};
use esp_soc::nat::{Connect, FlowId, Nat, NatTransport};
use esp_soc::wifi::sta::StaConfig;
use esp_soc::SocBus;
use std::io::{self, Read};
use std::net::SocketAddrV4;
use std::sync::{Arc, Mutex};

const REQUEST_MAX: usize = 192 * 1024;
const RESPONSE_MAX: usize = 512 * 1024;

#[derive(Default)]
pub(super) struct Phone {
    state: Arc<Mutex<Socket>>,
    response: Vec<u8>,
}
#[derive(Default)]
struct Socket {
    id: FlowId,
    pending: bool,
    closed: bool,
    request: Vec<u8>,
    offset: usize,
    received: Vec<u8>,
}
struct Transport(Arc<Mutex<Socket>>);

impl NatTransport for Transport {
    fn tcp_accept(&mut self) -> Option<(FlowId, [u8; 4], u16)> {
        let mut socket = self.0.lock().unwrap();
        std::mem::take(&mut socket.pending).then_some((socket.id, [0; 4], 80))
    }
    fn tcp_read(&mut self, id: FlowId, buf: &mut [u8]) -> io::Result<usize> {
        let mut socket = self.0.lock().unwrap();
        if id != socket.id || socket.closed { return Ok(0); }
        if socket.offset == socket.request.len() { return Err(io::ErrorKind::WouldBlock.into()); }
        let count = (&socket.request[socket.offset..]).read(buf)?;
        socket.offset += count;
        Ok(count)
    }
    fn tcp_write(&mut self, id: FlowId, data: &[u8]) -> io::Result<usize> {
        let mut socket = self.0.lock().unwrap();
        if id != socket.id || socket.closed || socket.received.len() + data.len() > RESPONSE_MAX {
            return Err(io::ErrorKind::BrokenPipe.into());
        }
        socket.received.extend_from_slice(data);
        Ok(data.len())
    }
    fn tcp_shutdown(&mut self, id: FlowId) { self.tcp_close(id, false); }
    fn tcp_close(&mut self, id: FlowId, _: bool) {
        let mut socket = self.0.lock().unwrap();
        if id == socket.id { socket.closed = true; }
    }
    fn tcp_connect(&mut self, _: SocketAddrV4) -> Option<FlowId> { None }
    fn tcp_state(&mut self, _: FlowId) -> Connect { Connect::Failed(io::ErrorKind::Unsupported) }
    fn udp_open(&mut self, _: SocketAddrV4) -> io::Result<FlowId> { Err(io::ErrorKind::Unsupported.into()) }
    fn udp_send(&mut self, _: FlowId, _: &[u8]) -> io::Result<usize> { Err(io::ErrorKind::Unsupported.into()) }
    fn udp_recv(&mut self, _: FlowId, _: &mut [u8]) -> io::Result<usize> { Err(io::ErrorKind::Unsupported.into()) }
    fn udp_close(&mut self, _: FlowId) {}
    fn resolver(&self) -> [u8; 4] { [0; 4] }
}

#[no_mangle]
pub unsafe extern "C" fn sugarat_phone_join(
    e: &mut Emu, ssid: *const u8, ssid_len: usize, password: *const u8, password_len: usize,
) -> u32 {
    let ssid = unsafe { text(ssid, ssid_len) };
    let password = unsafe { text(password, password_len) };
    if ssid.is_empty() || ssid.len() > 32
        || (!password.is_empty() && (!(8..=63).contains(&password.len()) || !password.is_ascii())) {
        return 1;
    }
    let Some(machine) = e.m.s3_mut() else { return 1 };
    let bus = &mut machine.bus;
    if e.phone.is_some() { bus.detach_sugarat_phone(); }
    let config = StaConfig {
        ssid: ssid.to_owned(),
        psk: (!password.is_empty()).then(|| password.to_owned()),
        mac: [0x02, 0x53, 0x54, 0x41, 0x00, 0x01],
    };
    if bus.attach_wifi_station(config).is_err() { return 1; }
    let phone = Phone::default();
    let transport = Transport(phone.state.clone());
    if bus.attach_nat(Some(Nat::with_transport(false, Box::new(transport))), false).is_err() {
        return 1;
    }
    e.phone = Some(phone);
    0
}

#[no_mangle]
pub extern "C" fn sugarat_phone_leave(e: &mut Emu) {
    if e.phone.take().is_none() { return; }
    if let Some(machine) = e.m.s3_mut() {
        machine.bus.detach_sugarat_phone();
    }
}

#[no_mangle]
pub extern "C" fn sugarat_phone_connected(e: &mut Emu) -> u32 {
    (e.phone.is_some() && e.m.s3_mut().is_some_and(|m| {
        m.bus.periph.wifi.link.station().and_then(|station| station.peer()).is_some()
    })) as u32
}

#[no_mangle]
pub unsafe extern "C" fn sugarat_phone_request(e: &mut Emu, ptr: *const u8, len: usize) -> u32 {
    if len == 0 || len > REQUEST_MAX || sugarat_phone_connected(e) == 0 { return 1; }
    let Some(phone) = e.phone.as_ref() else { return 1 };
    let mut socket = phone.state.lock().unwrap();
    *socket = Socket {
        id: socket.id.wrapping_add(1),
        pending: true,
        request: unsafe { bytes(ptr, len) }.to_vec(),
        ..Socket::default()
    };
    0
}

#[no_mangle]
pub extern "C" fn sugarat_phone_response(e: &mut Emu) -> usize {
    let Some(phone) = e.phone.as_mut() else { return 0 };
    let mut socket = phone.state.lock().unwrap();
    std::mem::swap(&mut phone.response, &mut socket.received);
    socket.received.clear();
    phone.response.len()
}

#[no_mangle]
pub extern "C" fn sugarat_phone_response_ptr(e: &Emu) -> *const u8 {
    e.phone.as_ref().map_or(std::ptr::null(), |phone| phone.response.as_ptr())
}

#[no_mangle]
pub extern "C" fn sugarat_phone_closed(e: &Emu) -> u32 {
    e.phone.as_ref().is_none_or(|phone| phone.state.lock().unwrap().closed) as u32
}

/// Copy the most recent advertised SSID into the 32-byte output buffer.
/// The low byte is its length and bit 8 indicates a password-protected network.
///
/// # Safety
/// `ssid` must point to 32 writable bytes outside the live emulator.
#[no_mangle]
pub unsafe extern "C" fn sugarat_phone_scan(e: &mut Emu, ssid: *mut u8) -> u32 {
    let Some(machine) = e.m.s3_mut() else { return 0 };
    let now_us = machine.bus.cycles / (esp32s3::periph::CPU_HZ / 1_000_000);
    let Some((name, secured)) = machine.bus.periph.wifi.link.guest_hotspot(now_us) else { return 0 };
    unsafe { std::ptr::copy_nonoverlapping(name.as_ptr(), ssid, name.len()) };
    name.len() as u32 | ((secured as u32) << 8)
}
