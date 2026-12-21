import { createServer } from 'node:http';
import { connect } from 'node:net';
import { resolve4 } from 'node:dns/promises';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';

const root = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.SUGARAT_PREVIEW_PORT || 8791);
const origin = 'http://127.0.0.1:' + port;
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.bin': 'application/octet-stream' };
const bridge = new WebSocketServer({ noServer: true, maxPayload: 512 * 1024 });
const ports = new Set([80, 443, 8000, 8080, 8443]);
// Some host network proxies return locally routed DNS aliases in 198.18/15.
// Accept them only for the Radio endpoints and ports used by this prototype.
const radioTargets = new Map([
  ['de1.api.radio-browser.info', new Set([443])],
  ['kexp.streamguys1.com', new Set([443])],
  ['stream.radioparadise.com', new Set([80, 443])],
  ['stream-uk1.radioparadise.com', new Set([80, 443])],
]);
const isRoutedAlias = ([a, b]) => a === 198 && (b === 18 || b === 19);
const publicIp = ([a, b, c]) => a > 0 && a < 224 && a !== 10 && a !== 127 &&
  !(a === 100 && b >= 64 && b <= 127) && !(a === 169 && b === 254) &&
  !(a === 172 && b >= 16 && b <= 31) && !(a === 192 && (b === 168 || (b === 0 && (c === 0 || c === 2)))) &&
  !(a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) &&
  !(a === 203 && b === 0 && c === 113);

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, origin).pathname);
    const path = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!path.startsWith(root + sep)) throw new Error('invalid path');
    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405).end(); return; }
    const file = await stat(path);
    if (!file.isFile()) throw new Error('not a file');
    response.writeHead(200, { 'Content-Type': mime[extname(path)] || 'application/octet-stream',
      'Content-Length': file.size, 'Cache-Control': 'no-store' });
    if (request.method === 'HEAD') response.end();
    else createReadStream(path).on('error', () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});

server.on('upgrade', (request, socket, head) => {
  if (request.url !== '/wifi-relay' || request.headers.origin !== origin ||
      request.headers.host !== new URL(origin).host) {
    socket.destroy();
    return;
  }
  bridge.handleUpgrade(request, socket, head, (ws) => bridge.emit('connection', ws));
});

bridge.on('connection', (ws) => {
  const flows = new Map();
  const radioAliases = new Map();
  let resolving = 0;
  function reply(kind, id, arg = 0, bytes = Buffer.alloc(0)) {
    if (ws.readyState !== WebSocket.OPEN) return;
    const data = Buffer.alloc(9 + bytes.length);
    data[0] = kind;
    data.writeUInt32LE(id, 1);
    data.writeUInt32LE(arg, 5);
    bytes.copy(data, 9);
    ws.send(data);
  }

  function tcpConnect(id, port, bytes) {
    const address = [...bytes].join('.');
    const alias = radioAliases.get(address);
    const allowedAlias = alias?.expiresAt > Date.now() && radioTargets.get(alias.name).has(port);
    if (bytes.length !== 4 || !(publicIp(bytes) || allowedAlias) || !ports.has(port) || flows.has(id) || flows.size >= 16) {
      reply(2, id, 3);
      return;
    }
    const socket = connect({ host: address, port, allowHalfOpen: true });
    flows.set(id, socket);
    let connected = false;
    let failed = false;
    socket.setTimeout(30000, () => socket.destroy(new Error('Timed out')));
    socket.on('connect', () => { connected = true; reply(1, id, 65536); });
    socket.on('data', (data) => { socket.pause(); reply(3, id, 0, data); });
    socket.on('end', () => reply(4, id));
    socket.on('error', (error) => {
      failed = true;
      if (flows.has(id)) reply(connected ? 5 : 2, id, error.code === 'ECONNREFUSED' ? 1 : 2);
    });
    socket.on('close', () => {
      if (flows.get(id) === socket) flows.delete(id);
      if (!connected && !failed) reply(2, id, 2);
    });
  }

  async function dns(id, qtype, bytes) {
    const name = bytes.toString('utf8').toLowerCase().replace(/\.$/, '');
    if (qtype === 28) { reply(8, id, 60); return; } // IPv4-only NAT
    if (qtype !== 1 || name.length > 253 || !/^(?:[a-z0-9-]+\.)+[a-z0-9-]+\.?$/i.test(name) || resolving >= 16) {
      reply(9, id, 3);
      return;
    }
    resolving++;
    try {
      const records = await resolve4(name, { ttl: true });
      const now = Date.now();
      for (const [address, alias] of radioAliases) {
        if (alias.expiresAt <= now) radioAliases.delete(address);
      }
      const allowed = [];
      for (const { address, ttl } of records) {
        const octets = address.split('.').map(Number);
        if (publicIp(octets)) {
          allowed.push({ octets, ttl });
        } else if (radioTargets.has(name) && isRoutedAlias(octets)) {
          const existing = radioAliases.get(address);
          if (existing && existing.name !== name) continue;
          // Give the guest time to open the socket after a short-lived DNS answer.
          radioAliases.set(address, { name, expiresAt: now + 10000 });
          allowed.push({ octets, ttl: Math.min(ttl, 1) });
        }
        if (allowed.length === 8) break;
      }
      if (!allowed.length) return reply(9, id, 3);
      reply(8, id, Math.min(...allowed.map(({ ttl }) => ttl)), Buffer.from(allowed.flatMap(({ octets }) => octets)));
    } catch (error) {
      reply(9, id, ['ENONAME', 'ENOTFOUND', 'ENODATA'].includes(error.code) ? 3 : 2);
    } finally {
      resolving--;
    }
  }

  ws.on('message', (packet, binary) => {
    if (!binary) return ws.close(1003);
    if (packet.length === 9 && packet[0] === 0) {
      flows.get(packet.readUInt32LE(1))?.resume();
      return;
    }
    for (let offset = 0; offset < packet.length;) {
      if (offset + 12 > packet.length) return ws.close(1002);
      const op = packet[offset];
      const targetPort = packet.readUInt16LE(offset + 2);
      const id = packet.readUInt32LE(offset + 4);
      const length = packet.readUInt32LE(offset + 8);
      if (offset + 12 + length > packet.length) return ws.close(1002);
      const bytes = packet.subarray(offset + 12, offset + 12 + length);
      offset += Math.ceil((12 + length) / 4) * 4;
      if (op === 1) tcpConnect(id, targetPort, bytes);
      else if (op === 2) flows.get(id)?.write(bytes, () => reply(6, id, length));
      else if (op === 3) flows.get(id)?.end();
      else if (op === 4) {
        const socket = flows.get(id);
        flows.delete(id);
        socket?.destroy();
      } else if (op === 8) void dns(id, targetPort, bytes);
    }
  });
  ws.on('error', () => ws.close());
  ws.on('close', () => {
    for (const socket of flows.values()) socket.destroy();
    flows.clear();
  });
});

server.listen(port, '127.0.0.1', () => console.log('Sugarat V1 simulator · ' + origin));
