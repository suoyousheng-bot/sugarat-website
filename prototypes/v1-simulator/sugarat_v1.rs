//! Sugarat V1 display, touch and side key, wired from the V1 firmware BSP.
use std::sync::{atomic::Ordering::Relaxed, Arc, Mutex};

use crate::i2c::{Cst820, ImuMotion, LiveAcceleration, Qmi8658};

use esp_soc::board::{BoardEdge, BoardModel, VirtualCycle};
use esp_soc::devices::co5300::{Co5300, Co5300Scan};
use esp_soc::devices::cst92xx::TouchState;

const SIZE: u16 = 360;
const LCD_RESET: u8 = 9;
const TOUCH_RESET: u8 = 5;
const TE: u8 = 18;
const SIDE_KEY: u8 = 6;
const BATTERY_LATCH: u8 = 7;
const AUDIO_PA_EN: u8 = 3;

pub struct SugaratV1 {
    panel: Co5300,
    touch: Arc<Mutex<TouchState>>,
    imu: Arc<ImuMotion>,
    accel: LiveAcceleration,
    speaker_on: bool,
    battery_latched: bool,
    power_cut: bool,
}

impl SugaratV1 {
    pub fn new() -> Self {
        Self {
            // ST77916 uses the same QSPI DCS framing for the window and RGB565 writes.
            panel: Co5300::new(SIZE.into(), SIZE.into(), 0).with_scan(Co5300Scan {
                pin: TE, lines: SIZE, period: 4_000_000, pulse_width: 24_000,
            }),
            touch: Default::default(),
            imu: Default::default(),
            accel: Arc::new(Mutex::new([0.0, 0.0, 1.0])),
            speaker_on: false,
            battery_latched: false,
            power_cut: false,
        }
    }
}

impl BoardModel for SugaratV1 {
    fn name(&self) -> &'static str { "sugarat-v1" }

    fn gpio_changes(&mut self, changes: &[(u8, bool)]) {
        for &(pin, level) in changes {
            if pin == BATTERY_LATCH {
                self.power_cut |= self.battery_latched && !level;
                self.battery_latched = level;
            }
            if pin == AUDIO_PA_EN { self.speaker_on = level; }
            if !level && pin == LCD_RESET { self.panel.reset(); }
            if !level && pin == TOUCH_RESET { *self.touch.lock().unwrap() = TouchState::default(); }
        }
    }

    fn take_power_cut(&mut self) -> bool { std::mem::take(&mut self.power_cut) }

    fn speaker_enabled(&self) -> bool { self.speaker_on }

    fn spi_transfer(&mut self, host: u8, tx: &[u8], rx_len: usize) -> Vec<u8> {
        if host == 2 { self.panel.transaction(tx); }
        vec![0xff; rx_len]
    }

    fn i2c_devices(&mut self) -> Vec<(u8, u8, Box<dyn crate::i2c::I2cDevice>)> {
        // The V1 driver polls the CST816-compatible registers 0x02–0x06 on I2C1.
        vec![
            (1, 0x15, Box::new(Cst820::new(self.touch.clone()))),
            (1, 0x6b, Box::new(Qmi8658::new(self.imu.clone()).with_reset_and_ctrl9()
                .with_live_acceleration(self.accel.clone()))),
        ]
    }

    fn touch(&mut self, x: u16, y: u16, down: bool) {
        let mut touch = self.touch.lock().unwrap();
        let (raw_x, raw_y) = (SIZE - 1 - y.min(SIZE - 1), x.min(SIZE - 1));
        // Update a held contact without discarding its unread press.
        if down && touch.down {
            touch.x = raw_x;
            touch.y = raw_y;
        } else {
            touch.update(raw_x, raw_y, down);
        }
    }

    fn display(&self) -> Option<(u32, u32, Vec<u16>, u64)> {
        Some((SIZE.into(), SIZE.into(), self.panel.frame.clone(), self.display_version()))
    }

    fn display_version(&self) -> u64 { self.panel.pixels_written }
    fn display_frames(&self) -> u64 { self.panel.frames }
    fn display_quiet_push(&self) -> bool { true }
    fn input_levels(&self) -> Vec<(u8, bool)> { vec![(TE, false), (SIDE_KEY, true), (0, true)] }
    fn next_deadline(&self) -> Option<VirtualCycle> { self.panel.next_deadline() }
    fn advance_to(&mut self, cycle: VirtualCycle) {
        self.imu.cycle.store(cycle, Relaxed);
        self.panel.advance_to(cycle);
    }
    fn set_tilt(&mut self, roll: f64, pitch: f64) -> bool {
        let (sr, cr) = roll.clamp(-60.0, 60.0).to_radians().sin_cos();
        let (sp, cp) = pitch.clamp(-90.0, 90.0).to_radians().sin_cos();
        // Screen acceleration: (-sr * cp, sp, cr * cp).
        // Inverse of the V1 firmware's QMI8658 axis map [2, -1, 3].
        *self.accel.lock().unwrap() = [-sp, -sr * cp, cr * cp];
        true
    }
    fn take_edges(&mut self) -> Vec<BoardEdge> { self.panel.take_edges() }
}
