import http from 'node:http';
import fs from 'node:fs';

const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const cfg = JSON.parse(read('config.json'));
const demo = process.argv.includes('--demo');
const initialUser = (process.argv[2] && !demo ? process.argv[2] : cfg.username || '').trim().replace(/^@/, '');

const hostName = cfg.host || 'lvh.me';
const port = Number(cfg.port) || 3000;
const iconMap = cfg.iconQua || {};
const gifts = Object.entries(cfg.qua).map(([name, size]) => [name, size, iconMap[name] || '0.webp']);

const clients = new Set();
const send = data => {
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  clients.forEach(r => {
    try { r.write(payload); } catch {}
  });
};

// Trạng thái điều khiển dùng chung giữa Bảng Điều Khiển và Màn View OBS (?mode=stage)
const state = {
  demo,
  connected: false,
  connecting: false,
  username: initialUser,
  statusText: demo ? 'Chế độ chạy thử (Demo)' : (initialUser ? `Đang kết nối @${initialUser}...` : 'Chưa kết nối TikTok'),
  speed: 1.0,
  showGifts: true,
  mcEnabled: true,
  mcEngine: 'auto', // 'auto' | 'vieneu' | 'browser'
  mcVoice: cfg.ttsVoice || 'Hải Đăng',
  mcVolume: 0.9
};

let liveConn = null;
let reconnectTimer = null;

async function disconnectTikTok() {
  if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
  if (liveConn) {
    try { liveConn.disconnect(); } catch {}
    liveConn = null;
  }
  state.connected = false;
  state.connecting = false;
  state.statusText = 'Đã ngắt kết nối TikTok';
  send({ type: 'state', state });
}

async function connectTikTok(user) {
  const clean = (user || '').trim().replace(/^@/, '');
  await disconnectTikTok();
  if (!clean) {
    state.username = '';
    state.statusText = 'Chưa nhập username TikTok';
    send({ type: 'state', state });
    return;
  }
  state.username = clean;
  state.connecting = true;
  state.statusText = `Đang kết nối @${clean}...`;
  send({ type: 'state', state });

  try {
    const { TikTokLiveConnection, WebcastEvent } = await import('tiktok-live-connector');
    const live = new TikTokLiveConnection(clean);
    liveConn = live;

    const tryConnect = () => {
      if (liveConn !== live) return;
      live.connect()
        .then(() => {
          if (liveConn !== live) return;
          state.connected = true;
          state.connecting = false;
          state.statusText = `Đã kết nối live @${clean}`;
          console.log(`Da ket noi live cua @${clean}`);
          send({ type: 'state', state });
        })
        .catch(e => {
          if (liveConn !== live) return;
          state.connected = false;
          state.connecting = true;
          state.statusText = `Chờ @${clean} bật live... (${e.message || 'thử lại sau 15s'})`;
          console.log('Chua ket noi duoc:', e.message);
          send({ type: 'state', state });
          reconnectTimer = setTimeout(tryConnect, 15000);
        });
    };

    live.on('disconnected', () => {
      if (liveConn !== live) return;
      state.connected = false;
      state.connecting = true;
      state.statusText = `Mất kết nối @${clean}, đang nối lại...`;
      send({ type: 'state', state });
      reconnectTimer = setTimeout(tryConnect, 5000);
    });

    live.on('error', e => console.log('Loi TikTok:', e?.info || e?.message || e));

    live.on(WebcastEvent.GIFT, d => {
      if (d.gift?.type === 1 && !d.repeatEnd) return;
      const gName = d.gift?.name || '';
      const found = gifts.find(([g]) => g.toLowerCase() === gName.toLowerCase());
      console.log(`Qua "${gName}" x${d.repeatCount} tu ${d.user?.nickname}`);
      if (!found) return;
      const count = Math.min(d.repeatCount || 1, cfg.toiDaMoiLanTang || 5);
      for (let i = 0; i < count; i++) {
        send({
          type: 'solve',
          name: d.user?.nickname || 'Ẩn danh',
          giftName: found[0],
          size: found[1],
          avatar: d.user?.avatarThumb?.urlList?.[0] || ''
        });
      }
    });

    tryConnect();
  } catch (e) {
    state.connected = false;
    state.connecting = false;
    state.statusText = 'Lỗi thư viện TikTok: ' + (e.message || e);
    send({ type: 'state', state });
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 65536) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${hostName}:${port}`);

  if (url.pathname === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' });
    res.write(`data: ${JSON.stringify({ type: 'config', gifts, demo, hostName, port, state })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (url.pathname === '/test') {
    const names = ['Minh', 'Thư', 'Bảo', 'Vân', 'Duy', 'Linh', 'An', 'Huy', 'Trang', 'Khánh'];
    const customName = (url.searchParams.get('name') || '').trim();
    const size = Number(url.searchParams.get('size')) || 3;
    const found = gifts.find(([, s]) => s === size);
    send({
      type: 'solve',
      name: customName || names[Math.random() * names.length | 0],
      giftName: found ? found[0] : `${size}x${size}`,
      size,
      avatar: ''
    });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end('{"ok":true}');
    return;
  }

  if (url.pathname === '/api/control' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      if (body.action === 'connect') {
        await connectTikTok(body.username);
      } else if (body.action === 'disconnect') {
        await disconnectTikTok();
      } else if (body.action === 'update') {
        if (typeof body.speed === 'number') state.speed = Math.max(0.4, Math.min(2.2, body.speed));
        if (typeof body.showGifts === 'boolean') state.showGifts = body.showGifts;
        if (typeof body.mcEnabled === 'boolean') state.mcEnabled = body.mcEnabled;
        if (typeof body.mcEngine === 'string') state.mcEngine = body.mcEngine;
        if (typeof body.mcVoice === 'string') state.mcVoice = body.mcVoice;
        if (typeof body.mcVolume === 'number') state.mcVolume = Math.max(0, Math.min(1, body.mcVolume));
        send({ type: 'state', state });
      } else if (['skip', 'clearQueue', 'clearRecords', 'clearTrophies', 'speak'].includes(body.action)) {
        send({ type: 'cmd', action: body.action, text: body.text || '' });
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, state }));
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  // Proxy VieNeu TTS cục bộ (tránh lỗi CORS trên trình duyệt)
  if (url.pathname === '/api/tts' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const ttsUrl = cfg.ttsUrl || 'http://127.0.0.1:8000/v1/audio/speech';
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4500);
      const r = await fetch(ttsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'vieneu-tts',
          input: String(body.text || '').slice(0, 320),
          voice: body.voice || state.mcVoice || 'Hải Đăng',
          response_format: 'wav'
        }),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!r.ok) throw new Error('TTS status ' + r.status);
      const buf = Buffer.from(await r.arrayBuffer());
      res.writeHead(200, { 'Content-Type': r.headers.get('content-type') || 'audio/wav' });
      res.end(buf);
    } catch {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end('{"error":"vieneu_offline"}');
    }
    return;
  }

  if (/^\/hand\/(left|right)\.glb$/.test(url.pathname)) {
    try {
      res.writeHead(200, { 'Content-Type': 'model/gltf-binary', 'Cache-Control': 'public, max-age=86400' });
      res.end(fs.readFileSync(new URL('node_modules/@webxr-input-profiles/assets/dist/profiles/generic-hand/' + url.pathname.slice(6), import.meta.url)));
    } catch {
      res.writeHead(404); res.end();
    }
    return;
  }

  if (url.pathname === '/qr-coffee.png') {
    try {
      const data = fs.readFileSync(new URL('public/qr-coffee.png', import.meta.url));
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' });
      res.end(data);
    } catch {
      res.writeHead(404); res.end();
    }
    return;
  }

  if (/^\/icons\/tiktok\/[a-zA-Z0-9_-]+\.webp$/.test(url.pathname)) {
    try {
      const data = fs.readFileSync(new URL('public' + url.pathname, import.meta.url));
      res.writeHead(200, { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400' });
      res.end(data);
    } catch {
      res.writeHead(404); res.end();
    }
    return;
  }

  if (['/lib/build/three.min.js', '/lib/examples/js/loaders/GLTFLoader.js'].includes(url.pathname)) {
    res.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'public, max-age=86400' });
    res.end(read('node_modules/three/' + url.pathname.slice(5)));
    return;
  }

  if (url.pathname === '/avatar') {
    (async () => {
      const u = new URL(url.searchParams.get('u'));
      if (u.protocol !== 'https:' || !/\.tiktokcdn(-us|-eu)?\.com$/.test(u.hostname)) throw 0;
      const r = await fetch(u, { redirect: 'error' });
      if (!r.ok) throw 0;
      res.writeHead(200, { 'Content-Type': r.headers.get('content-type') || 'image/jpeg' });
      res.end(Buffer.from(await r.arrayBuffer()));
    })().catch(() => { res.writeHead(404); res.end(); });
    return;
  }

  if (url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(read('public/index.html'));
    return;
  }

  res.writeHead(404);
  res.end();
}).listen(port, '0.0.0.0', () => {
  console.log('====================================================');
  console.log(`  Bang dieu khien + View : http://${hostName}:${port}`);
  console.log(`  Link Live OBS (9:16)   : http://${hostName}:${port}/?mode=stage`);
  console.log('====================================================');
});

if (!demo && initialUser) {
  connectTikTok(initialUser);
}
