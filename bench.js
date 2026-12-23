// The workbench: nine tools that run entirely in this tab.
// Nothing here makes a network request or saves what you paste.

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const utf8 = s => new TextEncoder().encode(s);
const text = b => new TextDecoder('utf-8', { fatal: true }).decode(b);
const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const size = n => n < 1024 ? n + ' bytes' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB';

/* ------------------------------------------------ shared logic */

function md5(bytes) {
  const K = md5.K ||= Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0);
  const R = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const len = bytes.length, total = ((len + 8 >> 6) + 1) * 64;
  const buf = new Uint8Array(total);
  buf.set(bytes);
  buf[len] = 128;
  const view = new DataView(buf.buffer);
  view.setUint32(total - 8, len * 8 >>> 0, true);
  view.setUint32(total - 4, Math.floor(len / 2 ** 29), true);
  let a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476;
  for (let o = 0; o < total; o += 64) {
    let a = a0, b = b0, c = c0, d = d0;
    for (let i = 0; i < 64; i++) {
      const q = i >> 4;
      const f = q === 0 ? b & c | ~b & d : q === 1 ? d & b | ~d & c : q === 2 ? b ^ c ^ d : c ^ (b | ~d);
      const g = q === 0 ? i : q === 1 ? (5 * i + 1) % 16 : q === 2 ? (3 * i + 5) % 16 : 7 * i % 16;
      const t = a + f + K[i] + view.getInt32(o + g * 4, true) | 0, s = R[q * 4 + i % 4];
      a = d; d = c; c = b; b = b + (t << s | t >>> 32 - s) | 0;
    }
    a0 = a0 + a | 0; b0 = b0 + b | 0; c0 = c0 + c | 0; d0 = d0 + d | 0;
  }
  const out = new DataView(new ArrayBuffer(16));
  [a0, b0, c0, d0].forEach((v, i) => out.setInt32(i * 4, v, true));
  return hex(new Uint8Array(out.buffer));
}

const rot13 = s => s.replace(/[a-z]/gi, c => String.fromCharCode(c.charCodeAt(0) + (c.toLowerCase() < 'n' ? 13 : -13)));
const FREQ = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, .15, .77, 4, 2.4, 6.7, 7.5, 1.9, .1, 6, 6.3, 9.1, 2.8, 1, 2.4, .15, 2, .07];
function unEnglish(s) {                       // lower is more like English
  const l = s.toLowerCase().replace(/[^a-z]/g, '');
  const n = Array(26).fill(0);
  for (const c of l) n[c.charCodeAt(0) - 97]++;
  return n.reduce((t, v, i) => t + (v / l.length * 100 - FREQ[i]) ** 2 / FREQ[i], 0);
}
function readable(bytes) {
  try {
    const t = text(bytes);
    return t.length && !/[\x00-\x08\x0e-\x1f\x7f]/.test(t) ? t : null;
  } catch { return null; }
}
function peelOnce(s) {
  const t = s.trim(), flat = t.replace(/\s+/g, '');
  let r;
  if (/^[01\s]+$/.test(t) && flat.length >= 8 && flat.length % 8 === 0 &&
      (r = readable(Uint8Array.from(flat.match(/.{8}/g), x => parseInt(x, 2))))) return ['Binary', r];
  const h = t.replace(/0x|\\x|[\s:,]/gi, '');
  if (/^[0-9a-f]+$/i.test(h) && h.length >= 6 && h.length % 2 === 0 &&
      (r = readable(Uint8Array.from(h.match(/../g), x => parseInt(x, 16))))) return ['Hex', r];
  if (/%[0-9a-f]{2}/i.test(t)) try { r = decodeURIComponent(t.replace(/\+/g, ' ')); if (r !== t) return ['URL encoding', r]; } catch {}
  if (/&(#\d+|#x[0-9a-f]+|amp|lt|gt|quot);/i.test(t)) {
    const names = { amp: '&', lt: '<', gt: '>', quot: '"' };
    return ['HTML entities', t.replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot);/gi, (m, e) => {
      if (e[0] !== '#') return names[e.toLowerCase()];
      const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1);
      return n <= 0x10ffff ? String.fromCodePoint(n) : m;
    })];
  }
  if (/^[A-Z2-7]+=*$/.test(flat) && flat.length >= 8 && flat.length % 8 === 0) {
    let bits = '';
    for (const c of flat.replace(/=+$/, '')) bits += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0');
    if ((r = readable(Uint8Array.from(bits.match(/.{8}/g) || [], x => parseInt(x, 2))))) return ['Base32', r];
  }
  const b = flat.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  if (/^[A-Za-z0-9+/]+$/.test(b) && b.length >= 8 && b.length % 4 !== 1) try {
    if ((r = readable(fromB64(b)))) return ['Base64', r];
  } catch {}
  const letters = t.replace(/[^a-z]/gi, '').length;
  if (letters >= 12 && letters / t.length > .6) {
    r = rot13(t);
    const common = s => (s.toLowerCase().match(/\b(the|and|is|to|of|in|it|you|that|for|this|with|not|are)\b/g) || []).length;
    if (common(r) > common(t) || common(r) === common(t) && unEnglish(r) < unEnglish(t) * .5) return ['ROT13', r];
  }
  return null;
}
function peel(s) {
  const out = [];
  for (let r, i = 0; i < 12 && (r = peelOnce(s)); i++) {
    out.push(r);
    s = r[1];
    if (r[0] === 'ROT13') break;
  }
  return out;
}

const SIGS = [
  ['PNG image', '89504e470d0a1a0a', 'png'], ['JPEG image', 'ffd8ff', 'jpg jpeg jfif'], ['GIF image', '47494638', 'gif'],
  ['PDF document', '25504446', 'pdf'], ['ZIP archive', '504b0304', 'zip docx xlsx pptx jar apk odt ods epub xpi'],
  ['Empty ZIP archive', '504b0506', 'zip'], ['Windows program', '4d5a', 'exe dll sys scr com'],
  ['Linux program (ELF)', '7f454c46', 'elf so o bin'], ['Mach-O program', 'cffaedfe', 'dylib bin'], ['Java class', 'cafebabe', 'class dylib'],
  ['7-Zip archive', '377abcaf271c', '7z'], ['RAR archive', '526172211a07', 'rar'], ['Gzip archive', '1f8b', 'gz tgz'],
  ['SQLite database', '53514c69746520666f726d61742033', 'db sqlite sqlite3'], ['Old Office file', 'd0cf11e0a1b11ae1', 'doc xls ppt msi msg'],
  ['Packet capture', 'd4c3b2a1', 'pcap cap'], ['Packet capture (pcapng)', '0a0d0d0a', 'pcapng'], ['Windows event log', '456c6646696c65', 'evtx'],
  ['Windows shortcut', '4c00000001140200', 'lnk'], ['MP3 audio', '494433', 'mp3'], ['Script', '2321', 'sh py pl rb'], ['BMP image', '424d', 'bmp']
].map(([name, sig, ext]) => ({ name, sig, ext: ext.split(' ') }));

function identify(bytes) {
  const head = hex(bytes.subarray(0, 40));
  if (head.startsWith('52494646')) {
    const kind = head.slice(16, 24);
    if (kind === '57454250') return { name: 'WebP image', sig: '52494646', ext: ['webp'] };
    if (kind === '57415645') return { name: 'WAV audio', sig: '52494646', ext: ['wav'] };
  }
  if (head.slice(8, 16) === '66747970') return { name: 'MP4 or related media', sig: head.slice(0, 16), ext: ['mp4', 'm4a', 'm4v', 'mov', 'heic', 'avif'] };
  return SIGS.find(s => head.startsWith(s.sig));
}
function entropy(bytes) {
  if (!bytes.length) return 0;
  const n = new Uint32Array(256);
  for (const b of bytes) n[b]++;
  return n.reduce((t, c) => c ? t - c / bytes.length * Math.log2(c / bytes.length) : t, 0);
}
function strings(bytes, min = 5, limit = 400) {
  const out = [];
  let s = '';
  for (let i = 0; i <= bytes.length && out.length < limit; i++) {
    const c = bytes[i];
    if (c >= 32 && c < 127) { if (s.length < 400) s += String.fromCharCode(c); }
    else { if (s.length >= min) out.push(s); s = ''; }
  }
  return out;
}

const LOG_RE = /^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+) (.+?)(?: HTTP\/[\d.]+)?" (\d{3}) (\S+)(?: "[^"]*" "([^"]*)")?/;
const PROBES = [
  ['Path traversal', /\.\.(\/|%2f)|%2e%2e|\/etc\/passwd/i], ['SQL injection attempt', /union(\+|%20|\s)+(all(\+|%20|\s)+)?select|('|%27)(\+|%20|\s)*or(\+|%20|\s)|sleep\(\d/i],
  ['XSS attempt', /<script|%3cscript|onerror(=|%3d)/i], ['Looking for secrets', /\/\.(env|git|aws|ssh|htpasswd)/i], ['Looking for admin pages', /wp-login|phpmyadmin|\/xmlrpc\.php/i]
];
function readLog(raw) {
  const rows = [];
  let skipped = 0;
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const m = LOG_RE.exec(line);
    m ? rows.push({ ip: m[1], method: m[3], path: m[4], status: +m[5], ua: m[7] || '', line }) : skipped++;
  }
  const ips = new Map(), alerts = [];
  for (const r of rows) {
    if (!ips.has(r.ip)) ips.set(r.ip, []);
    ips.get(r.ip).push(r);
  }
  for (const [ip, rs] of ips) {
    const isLogin = r => r.method === 'POST' && /log-?in|signin|auth|session/i.test(r.path);
    const fails = rs.filter(r => isLogin(r) && (r.status === 401 || r.status === 403));
    if (fails.length >= 5) {
      const after = rs.slice(rs.indexOf(fails[4])).find(r => isLogin(r) && r.status < 400);
      alerts.push(after ? ['bad', ip, `${fails.length} failed logins, then one that worked`, after.line] : ['warn', ip, `${fails.length} failed logins`, fails.at(-1).line]);
    }
    for (const [name, re] of PROBES) {
      const hits = rs.filter(r => re.test(r.path));
      if (hits.length) alerts.push([hits.some(r => r.status === 200) ? 'bad' : 'warn', ip, `${name}, ${hits.length} request${hits.length > 1 ? 's' : ''}${hits.some(r => r.status === 200) ? ', and the server answered 200' : ''}`, (hits.find(r => r.status === 200) || hits[0]).line]);
    }
    const bot = rs.find(r => /sqlmap|nikto|nuclei|gobuster|ffuf|feroxbuster|masscan|nmap/i.test(r.ua));
    if (bot) alerts.push(['warn', ip, 'Scanner in the user agent: ' + bot.ua, bot.line]);
  }
  return { rows, skipped, ips: [...ips].map(([ip, r]) => [ip, r.length]).sort((a, b) => b[1] - a[1]), alerts: alerts.sort((a, b) => (a[0] > b[0]) - (a[0] < b[0])) };
}

function readJwt(token) {
  const p = token.trim().replace(/^Bearer\s+/i, '').split('.');
  if (p.length === 5) throw Error('This is an encrypted token (JWE). It can’t be read without the key.');
  if (p.length !== 3) throw Error('A JWT has three parts separated by dots. This has ' + p.length + '.');
  const part = (s, n) => { try { return JSON.parse(text(fromB64(s.replace(/-/g, '+').replace(/_/g, '/')))); } catch { throw Error(`The ${n} isn’t valid Base64 JSON.`); } };
  const head = part(p[0], 'header'), body = part(p[1], 'payload'), notes = [], now = Date.now() / 1000;
  const when = t => new Date(t * 1000).toLocaleString();
  if (/^none$/i.test(head.alg)) notes.push(['bad', 'Algorithm is “none”', 'Nothing signs this token, so anyone can edit it. A server must refuse it.']);
  else if (/^HS/.test(head.alg)) notes.push(['ok', head.alg + ' uses one shared secret', 'It’s only as strong as that secret. A short one can be guessed offline.']);
  else notes.push(['ok', String(head.alg) + ' uses a key pair', 'The server should accept this algorithm only, never whatever the token asks for.']);
  if (!p[2] && !/^none$/i.test(head.alg)) notes.push(['bad', 'The signature is empty', 'It claims to be signed but isn’t.']);
  if (typeof body.exp !== 'number') notes.push(['warn', 'It never expires', 'There’s no exp claim, so a stolen token works until the key changes.']);
  else notes.push(body.exp < now ? ['warn', 'Expired', when(body.exp)] : ['ok', 'Expires', when(body.exp)]);
  if (typeof body.iat === 'number') notes.push(['ok', 'Issued', when(body.iat)]);
  const secret = Object.keys(body).filter(k => /pass|secret|ssn|card/i.test(k));
  if (secret.length) notes.push(['bad', 'Sensitive data in the payload', secret.join(', ') + '. Anyone holding the token can read it.']);
  return { head, body, notes };
}

function readHeaders(raw) {
  const h = new Map(), cookies = [];
  for (const line of raw.split(/\r?\n/)) {
    const m = /^\s*([\w-]+)\s*:\s*(.*)$/.exec(line);
    if (!m) continue;
    const k = m[1].toLowerCase();
    k === 'set-cookie' ? cookies.push(m[2]) : h.set(k, m[2]);
  }
  const csp = h.get('content-security-policy') || '', hsts = +(/max-age="?(\d+)/i.exec(h.get('strict-transport-security') || '') || [])[1] || 0;
  const weakCookies = cookies.filter(c => !/;\s*secure/i.test(c) || !/;\s*httponly/i.test(c) || !/;\s*samesite/i.test(c)).map(c => c.split('=')[0]);
  const leaks = ['server', 'x-powered-by', 'x-aspnet-version'].filter(k => /\d/.test(h.get(k) || ''));
  return {
    found: h.size + cookies.length,
    checks: [
      [csp ? /unsafe-inline|unsafe-eval/.test(csp) ? 'warn' : 'ok' : 'bad', 'Content-Security-Policy', !csp ? 'Missing. It’s the main defence against injected scripts.' : /unsafe-inline|unsafe-eval/.test(csp) ? 'Present, but unsafe-inline or unsafe-eval weakens it.' : 'Present.', "Content-Security-Policy: default-src 'self'; frame-ancestors 'none'"],
      [hsts >= 15552000 ? 'ok' : hsts ? 'warn' : 'bad', 'Strict-Transport-Security', hsts >= 15552000 ? 'Browsers will insist on HTTPS.' : hsts ? 'The max-age is under six months.' : 'Missing. A first visit can be pushed down to HTTP.', 'Strict-Transport-Security: max-age=31536000; includeSubDomains'],
      [/nosniff/i.test(h.get('x-content-type-options') || '') ? 'ok' : 'bad', 'X-Content-Type-Options', /nosniff/i.test(h.get('x-content-type-options') || '') ? 'Browsers won’t guess file types.' : 'Missing. An upload could be run as a script.', 'X-Content-Type-Options: nosniff'],
      [h.has('x-frame-options') || /frame-ancestors/.test(csp) ? 'ok' : 'bad', 'Clickjacking protection', h.has('x-frame-options') || /frame-ancestors/.test(csp) ? 'Other sites can’t freely frame this page.' : 'Missing. Another site could frame this page.', 'X-Frame-Options: DENY'],
      [h.has('referrer-policy') ? 'ok' : 'warn', 'Referrer-Policy', h.has('referrer-policy') ? h.get('referrer-policy') : 'Not set. Browsers use a sensible default, but say it explicitly.', 'Referrer-Policy: strict-origin-when-cross-origin'],
      [h.has('permissions-policy') ? 'ok' : 'warn', 'Permissions-Policy', h.has('permissions-policy') ? 'Present.' : 'Not set. It switches off features you don’t use.', 'Permissions-Policy: camera=(), microphone=(), geolocation=()'],
      [weakCookies.length ? 'bad' : 'ok', 'Cookie flags', weakCookies.length ? 'Missing Secure, HttpOnly or SameSite on: ' + weakCookies.join(', ') : cookies.length ? 'All cookies set all three flags.' : 'No cookies set here.', 'Set-Cookie: id=…; Secure; HttpOnly; SameSite=Lax'],
      [leaks.length ? 'warn' : 'ok', 'Version leaks', leaks.length ? leaks.map(k => k + ': ' + h.get(k)).join(', ') : 'No version numbers given away.', '(turn off version banners in the server config)']
    ]
  };
}

const defang = s => s.replace(/https?(?=:\/\/)/gi, m => m.replace(/t/gi, 'x')).replace(/\b(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\b/g, '$1[.]$2[.]$3[.]$4').replace(/([\w-])\.(?=[a-z]{2,}\b)/gi, '$1[.]').replace(/@/g, '[@]');
const refang = s => s.replace(/hxxp/gi, 'http').replace(/\[\.\]|\(\.\)|\[dot\]/gi, '.').replace(/\[@\]|\[at\]/gi, '@').replace(/\[:\]/g, ':');
function findIocs(raw) {
  let s = refang(raw);
  const out = [], take = (name, re, ok = () => true) => {
    const hits = [...new Set(s.match(re) || [])].filter(ok);
    if (hits.length) out.push([name, hits]);
  };
  take('CVEs', /CVE-\d{4}-\d{4,}/gi);
  take('URLs', /https?:\/\/[^\s"'<>)\]]+/gi);
  take('Emails', /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g);
  take('IPv4 addresses', /\b\d{1,3}(?:\.\d{1,3}){3}\b/g, ip => ip.split('.').every(n => +n < 256));
  take('SHA-256', /\b[a-f0-9]{64}\b/gi);
  take('SHA-1', /\b[a-f0-9]{40}\b/gi);
  take('MD5', /\b[a-f0-9]{32}\b/gi);
  s = s.replace(/[\w.+-]+@/g, ' ');
  const file = /\.(exe|dll|js|php|html?|txt|docx?|xlsx?|pdf|zip|ps1|bat|png|jpe?g|log|json|py|sh)$/i;
  take('Domains', /\b(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}\b/gi, d => !file.test(d));
  return out;
}

function readCidr(s) {
  const m = /^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*(?:\/\s*(\d{1,2}))?\s*$/.exec(s);
  if (!m || m.slice(1, 5).some(n => +n > 255) || +(m[5] ?? 32) > 32) return null;
  const bits = +(m[5] ?? 32), ip = m.slice(1, 5).reduce((t, n) => t * 256 + +n, 0), count = 2 ** (32 - bits);
  const net = Math.floor(ip / count) * count, last = net + count - 1;
  const dot = n => [24, 16, 8, 0].map(k => Math.floor(n / 2 ** k) % 256).join('.');
  const [a, b] = [+m[1], +m[2]];
  const kind = a === 10 || a === 172 && b > 15 && b < 32 || a === 192 && b === 168 ? 'Private' : a === 127 ? 'Loopback' : a === 169 && b === 254 ? 'Link-local' : a === 100 && b > 63 && b < 128 ? 'Carrier NAT' : a > 239 ? 'Reserved' : a > 223 ? 'Multicast' : 'Public or special use';
  return { ip: dot(ip), bits, kind, net: dot(net), last: dot(last), mask: dot(2 ** 32 - count), wild: dot(count - 1), first: dot(bits > 30 ? net : net + 1), end: dot(bits > 30 ? last : last - 1), usable: bits > 30 ? count : count - 2, binary: ip.toString(2).padStart(32, '0') };
}

/* ------------------------------------------------ samples (also used by the puzzles) */

const logLine = (ip, time, request, status, bytes, agent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)') => `${ip} - - [23/Dec/2026:${time} +0530] "${request} HTTP/1.1" ${status} ${bytes} "-" "${agent}"`;
const SAMPLE = {
  log: [
    logLine('198.51.100.8', '09:00:12', 'GET /', 200, 5120), logLine('198.51.100.8', '09:00:13', 'GET /style.css', 200, 1840),
    logLine('198.51.100.31', '09:01:40', 'GET /blog', 301, 0), logLine('198.51.100.31', '09:01:41', 'GET /blog/', 200, 9210),
    logLine('192.0.2.60', '09:02:02', 'GET /admin/', 404, 153, 'Mozilla/5.0 (Nikto/2.5.0)'), logLine('192.0.2.60', '09:02:03', 'GET /.git/config', 404, 153, 'Mozilla/5.0 (Nikto/2.5.0)'),
    logLine('192.0.2.60', '09:02:04', 'GET /.env', 200, 412, 'Mozilla/5.0 (Nikto/2.5.0)'), logLine('192.0.2.60', '09:02:05', 'GET /item?id=1%27%20or%201=1', 500, 311, 'Mozilla/5.0 (Nikto/2.5.0)'),
    logLine('198.51.100.8', '09:03:20', 'GET /contact', 200, 2210)
  ].join('\n'),
  decode: 'NDI3MjY1NjE2YjIwNjk3NDIwNzQ2ZjIwNmM2NTYxNzI2ZTIwNjk3NDJl',
  jwt: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMDQyIiwibmFtZSI6IlRlc3QgVXNlciIsImFkbWluIjpmYWxzZSwiaWF0IjoxNzk3OTg0MDAwfQ.c2FtcGxlLXNpZ25hdHVyZS1ub3QtcmVhbA',
  headers: 'HTTP/2 200\nserver: nginx/1.18.0\ncontent-type: text/html; charset=utf-8\nx-content-type-options: nosniff\nstrict-transport-security: max-age=86400\nset-cookie: session=8f1c2; Path=/; HttpOnly',
  ioc: 'The dropper called hxxps://cdn[.]bad-updates[.]example/stage2.exe from 203.0.113.9.\nSender: billing@invoices-example[.]com\nSHA-256: 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08\nRelated to CVE-2021-44228.',
  zip: 'UEsDBBQAAAAAAAAAIQAAAAAAAAAAAAAAAAAJAAAAaGVsbG8udHh0'
};

/* ------------------------------------------------ the tool panels */

const notes = list => list.map(([kind, title, body, code]) => `<li class="${kind}"><b>${esc(title)}</b><span>${esc(body)}</span>${code ? `<code>${esc(code)}</code>` : ''}</li>`).join('');
const facts = list => `<dl class="facts">${list.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
const bars = list => { const max = Math.max(...list.map(x => x[1]), 1); return `<div class="bars">${list.map(([k, v, c]) => `<div><span>${esc(k)}</span><i class="${c || ''}" style="width:${v / max * 100}%"></i><b>${v}</b></div>`).join('')}</div>`; };
const area = (id, label, rows = 5) => `<label for="${id}">${label}</label><textarea id="${id}" rows="${rows}" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>`;
const picker = (id, label) => `<label class="drop" for="${id}"><b>${label}</b><span>or drop one here. It never leaves this tab.</span><input id="${id}" type="file"></label>`;
const err = m => `<p class="err">${esc(m)}</p>`;

function onFile(root, input, use) {
  const zone = input.closest('.drop');
  input.addEventListener('change', () => input.files[0] && use(input.files[0]));
  for (const t of ['dragenter', 'dragover']) zone.addEventListener(t, e => { e.preventDefault(); zone.classList.add('over'); });
  for (const t of ['dragleave', 'drop']) zone.addEventListener(t, e => { e.preventDefault(); zone.classList.remove('over'); });
  zone.addEventListener('drop', e => e.dataTransfer.files[0] && use(e.dataTransfer.files[0]));
}
function live(root, id, start, draw) {         // redraw as the person types
  const el = $('#' + id, root);
  el.value = start;
  el.addEventListener('input', () => draw(el.value));
  draw(start);
}

const BENCH = [
  { id: 'decode', name: 'Decoder', what: 'Paste scrambled text. It works out each layer by itself: Base64, Base32, hex, binary, URL, HTML and ROT13.',
    html: area('t-decode', 'Scrambled text') + '<div class="out" aria-live="polite"></div><details><summary>Encode something instead</summary><label for="t-enc">Plain text</label><input id="t-enc" type="text" value="hello, hacker" autocomplete="off"><dl class="facts wide" id="t-encout"></dl></details>',
    open(root, given) {
      live(root, 't-decode', given ?? SAMPLE.decode, v => {
        const layers = peel(v);
        $('.out', root).innerHTML = !v.trim() ? err('Paste something to decode.') : layers.length ? '<ol class="layers">' + layers.map(([k, r], i) => `<li class="${i === layers.length - 1 ? 'last' : ''}"><span>${k}</span><code>${esc(r)}</code><button type="button" class="copy">Copy</button></li>`).join('') + '</ol>' : err('No encoding recognised. It may be encrypted, hashed, or plain text already.');
      });
      live(root, 't-enc', 'hello, hacker', v => {
        const b = utf8(v);
        $('#t-encout', root).innerHTML = [['Base64', btoa(Array.from(b, x => String.fromCharCode(x)).join(''))], ['Hex', hex(b)], ['URL', encodeURIComponent(v.toWellFormed?.() ?? v)], ['ROT13', rot13(v)], ['Binary', Array.from(b, x => x.toString(2).padStart(8, '0')).join(' ')]].map(([k, x]) => `<div><dt>${k}</dt><dd>${esc(x)}</dd><button type="button" class="copy">Copy</button></div>`).join('');
      });
    } },

  { id: 'hash', name: 'Hashes', what: 'Fingerprint text or a file, and check it against the hash a download page gives you.',
    html: '<div class="two"><div>' + area('t-hash', 'Text', 3) + '</div><div>' + picker('t-hashf', 'Choose a file') + '</div></div><label for="t-cmp">Expected hash (optional)</label><input id="t-cmp" type="text" spellcheck="false" autocomplete="off" placeholder="Paste a hash to compare"><div class="out" aria-live="polite"></div>',
    open(root) {
      let got = [], label = '', run = 0;
      const show = () => {
        const want = $('#t-cmp', root).value.trim().toLowerCase(), hit = got.find(x => x[1] === want);
        const kind = { 32: 'MD5 or NTLM', 40: 'SHA-1', 64: 'SHA-256', 96: 'SHA-384', 128: 'SHA-512' }[want.length];
        const guess = /^\$2[aby]\$/.test(want) ? 'bcrypt' : /^\$6\$/.test(want) ? 'SHA-512 crypt' : /^\$argon2/.test(want) ? 'Argon2' : /^[a-f0-9]+$/.test(want) && kind;
        $('.out', root).innerHTML = `<p class="hint">${esc(label)}</p><dl class="facts wide">${got.map(([k, v]) => `<div class="${hit && hit[0] === k ? 'hit' : ''}"><dt>${k}</dt><dd>${v}</dd><button type="button" class="copy">Copy</button></div>`).join('')}</dl>` + (want ? `<ul class="notes">${notes([hit ? ['ok', 'Match', `The ${hit[0]} is identical.`] : ['bad', 'No match', guess ? `That looks like ${guess}, but it isn’t the hash of this.` : 'That doesn’t look like a hash I know.']])}</ul>` : '');
      };
      const work = async (bytes, name) => {
        const mine = ++run, out = [['MD5', md5(bytes)]];
        for (const a of ['SHA-1', 'SHA-256', 'SHA-512']) if (globalThis.crypto?.subtle) out.push([a, hex(new Uint8Array(await crypto.subtle.digest(a, bytes)))]);
        if (mine !== run) return;
        got = out; label = name; show();
      };
      $('#t-cmp', root).addEventListener('input', show);
      live(root, 't-hash', 'trust, but verify', v => work(utf8(v), `Hashing your text, ${size(utf8(v).length)}`));
      onFile(root, $('#t-hashf', root), async f => {
        if (f.size > 3e8) return void ($('.out', root).innerHTML = err('That file is over 300 MB, too big for a browser tab.'));
        $('.out', root).innerHTML = '<p class="hint">Reading the file…</p>';
        work(new Uint8Array(await f.arrayBuffer()), `${f.name}, ${size(f.size)}`);
      });
    } },

  { id: 'hex', name: 'File check', what: 'See what a file really is, whatever its name says. Checks the signature, randomness, hidden strings and raw bytes.',
    html: picker('t-hexf', 'Choose any file') + '<div class="out" aria-live="polite"></div><p class="hint">Need more? My full hex editor is <a href="https://d3v4nshpat3l.github.io/HexForgeStudio/" target="_blank" rel="noopener">Hex Forge Studio</a>.</p>',
    open(root, given) {
      let page = 0, bytes, name;
      const draw = () => {
        const id = identify(bytes), ext = (/\.([^.]+)$/.exec(name) || [])[1]?.toLowerCase(), e = entropy(bytes.length > 4e6 ? bytes.subarray(0, 4e6) : bytes);
        const wrong = id && ext && !id.ext.includes(ext), per = 256, pages = Math.max(1, Math.ceil(bytes.length / per)), off = page * per, sig = id ? id.sig.length / 2 : 0;
        const list = [[wrong ? 'bad' : id ? 'ok' : 'warn', id ? 'Really a ' + id.name : 'No known signature', wrong ? `But it’s named .${ext}. Treat it with suspicion.` : id ? 'The name and the bytes agree.' : 'It may be plain text, or a format this tool doesn’t know.'],
          [e > 7.5 ? 'warn' : 'ok', `Randomness ${e.toFixed(2)} out of 8`, e > 7.5 ? 'Very high. Normal for photos and archives, odd for anything else.' : 'Nothing here looks packed or encrypted.']];
        const rows = [];
        for (let i = off; i < Math.min(off + per, bytes.length); i += 16) {
          const b = [...bytes.subarray(i, i + 16)];
          rows.push(`<span class="o">${i.toString(16).padStart(8, '0')}</span>  ${b.map((x, j) => i + j < sig ? `<mark>${x.toString(16).padStart(2, '0')}</mark>` : x.toString(16).padStart(2, '0')).join(' ')}${'   '.repeat(16 - b.length)}  ${esc(b.map(x => x > 31 && x < 127 ? String.fromCharCode(x) : '.').join(''))}`);
        }
        const s = strings(bytes);
        $('.out', root).innerHTML = `<p class="hint">${esc(name)}, ${size(bytes.length)}</p><ul class="notes">${notes(list)}</ul><pre class="dump" tabindex="0">${rows.join('\n') || 'Empty file'}</pre><div class="pager"><button type="button" ${page ? '' : 'disabled'} data-p="-1">Previous</button><span>Page ${page + 1} of ${pages}</span><button type="button" ${page < pages - 1 ? '' : 'disabled'} data-p="1">Next</button></div><details ${s.length < 12 ? 'open' : ''}><summary>${s.length}${s.length === 400 ? '+' : ''} readable string${s.length === 1 ? '' : 's'}</summary><pre class="dump" tabindex="0">${esc(s.join('\n')) || 'None found'}</pre></details>`;
      };
      $('.out', root).addEventListener('click', e => { const p = e.target.dataset?.p; if (p) { page += +p; draw(); } });
      const load = (b, n) => { bytes = b; name = n; page = 0; draw(); };
      onFile(root, $('#t-hexf', root), async f => f.size > 3e8 ? $('.out', root).innerHTML = err('That file is over 300 MB, too big for a browser tab.') : load(new Uint8Array(await f.arrayBuffer()), f.name));
      given ? load(fromB64(given.data), given.name) : load(fromB64(SAMPLE.zip), 'sample.zip');
    } },

  { id: 'logs', name: 'Log analyser', what: 'Paste an Apache or Nginx access log. It counts responses and points at brute force, probing and scanners.',
    html: area('t-logs', 'Access log', 7) + picker('t-logsf', 'Choose a log file') + '<div class="out" aria-live="polite"></div>',
    open(root, given) {
      const draw = v => {
        const r = readLog(v), group = c => r.rows.filter(x => Math.floor(x.status / 100) === c).length;
        $('.out', root).innerHTML = !r.rows.length ? err('No access log lines recognised. It needs the common or combined format.') :
          `<div class="two"><div><h4>Responses</h4>${bars([['2xx fine', group(2)], ['3xx moved', group(3)], ['4xx refused', group(4), 'hot'], ['5xx broken', group(5), 'hot']])}</div><div><h4>Busiest addresses</h4>${bars(r.ips.slice(0, 5))}</div></div><h4>Worth a look</h4><ul class="notes">${r.alerts.length ? notes(r.alerts.slice(0, 40).map(([k, ip, m, l]) => [k, ip, m, l])) : notes([['ok', 'Nothing stands out', 'That’s not proof it’s clean. These are simple rules.']])}</ul><p class="hint">${r.rows.length} lines read${r.skipped ? `, ${r.skipped} not recognised` : ''}</p>`;
      };
      live(root, 't-logs', given ?? SAMPLE.log, draw);
      onFile(root, $('#t-logsf', root), async f => {
        if (f.size > 3e7) return void ($('.out', root).innerHTML = err('That log is over 30 MB. Trim it first, for example with tail -n 100000.'));
        const v = await f.text();
        $('#t-logs', root).value = v.length > 2e5 ? v.slice(0, 2e5) + '\n(only the start is shown here; all of it was read)' : v;
        draw(v);
      });
    } },

  { id: 'jwt', name: 'JWT reader', what: 'Open a login token and see what it claims. It doesn’t check the signature, only a server with the key can.',
    html: area('t-jwt', 'Token', 4) + '<div class="out" aria-live="polite"></div>',
    open(root, given) {
      live(root, 't-jwt', given ?? SAMPLE.jwt, v => {
        try {
          const j = readJwt(v), box = o => `<pre class="dump" tabindex="0">${esc(JSON.stringify(o, null, 2))}</pre>`;
          $('.out', root).innerHTML = `<div class="two"><div><h4>Header</h4>${box(j.head)}</div><div><h4>Payload</h4>${box(j.body)}</div></div><ul class="notes">${notes(j.notes)}</ul>`;
        } catch (e) { $('.out', root).innerHTML = err(e.message); }
      });
    } },

  { id: 'headers', name: 'Header check', what: 'Paste what curl -I prints for your site. It grades the security headers and gives you the line to add.',
    html: area('t-headers', 'Response headers', 7) + '<div class="out" aria-live="polite"></div>',
    open(root) {
      live(root, 't-headers', SAMPLE.headers, v => {
        const r = readHeaders(v), n = r.checks.filter(c => c[0] === 'ok').length;
        $('.out', root).innerHTML = r.found ? `<p class="score"><b>${n}</b> of ${r.checks.length} checks pass</p><ul class="notes">${notes(r.checks.map(([k, t, b, fix]) => [k, t, b, k === 'ok' ? '' : fix]))}</ul>` : err('No headers found. Each line should look like “name: value”.');
      });
    } },

  { id: 'ioc', name: 'IOC extractor', what: 'Drop in a threat report or a suspicious email. It pulls out addresses, links, hashes and CVEs, made safe to share.',
    html: area('t-ioc', 'Report or email text', 6) + '<label class="check"><input id="t-safe" type="checkbox" checked> Make links unclickable (hxxp, [.])</label><div class="out" aria-live="polite"></div>',
    open(root) {
      const draw = () => {
        const safe = $('#t-safe', root).checked, list = findIocs($('#t-ioc', root).value);
        const fmt = (k, v) => safe && k === 'URLs' ? v.replace(/^https?:\/\/[^/?#]+/i, defang) : safe && /Email|IPv4|Domain/.test(k) ? defang(v) : v;
        $('.out', root).innerHTML = list.length ? `<div class="iocs">${list.map(([k, v]) => `<div><h4>${k} <span>${v.length}</span></h4><pre class="dump" tabindex="0">${esc(v.map(x => fmt(k, x)).join('\n'))}</pre></div>`).join('')}</div><button type="button" class="copy ghost" data-copy="${esc(list.flatMap(([k, v]) => v.map(x => fmt(k, x))).join('\n'))}">Copy all</button>` : err('No indicators found.');
      };
      $('#t-safe', root).addEventListener('change', draw);
      live(root, 't-ioc', SAMPLE.ioc, draw);
    } },

  { id: 'subnet', name: 'Subnets', what: 'Type an address like 10.0.0.0/24 and get the range, mask and how many machines fit.',
    html: '<label for="t-cidr">Address and prefix</label><input id="t-cidr" type="text" inputmode="text" autocomplete="off" spellcheck="false"><div class="out" aria-live="polite"></div>',
    open(root) {
      live(root, 't-cidr', '192.168.10.77/26', v => {
        const r = readCidr(v);
        $('.out', root).innerHTML = r ? `<p class="bits" aria-hidden="true"><b>${r.binary.slice(0, r.bits)}</b><span>${r.binary.slice(r.bits)}</span></p><p class="hint">The bright bits name the network. The dim ones name the machine.</p>` + facts([['Network', `${r.net}/${r.bits}`], ['Usable addresses', r.usable.toLocaleString('en')], ['First', r.first], ['Last', r.end], ['Broadcast', r.bits > 30 ? 'None' : r.last], ['Mask', r.mask], ['Wildcard', r.wild], ['Type', r.kind]]) : err('Use the form 192.168.1.10/24.');
      });
    } },

  { id: 'chmod', name: 'chmod', what: 'Tick who can do what, or type the number. It explains the risky ones.',
    html: '<div class="modes" role="group" aria-label="Permissions">' + ['Owner', 'Group', 'Everyone'].map((w, i) => `<fieldset><legend>${w}</legend>${['Read', 'Write', 'Run'].map((p, j) => `<label class="check"><input type="checkbox" id="t-m${i}${j}" data-v="${4 >> j}" data-w="${i}"> ${p}</label>`).join('')}</fieldset>`).join('') + '</div><label for="t-oct">Number</label><input id="t-oct" type="text" inputmode="numeric" maxlength="3" autocomplete="off"><div class="out" aria-live="polite"></div>',
    open(root) {
      const oct = $('#t-oct', root), boxes = $$('[data-v]', root);
      const draw = () => {
        const m = oct.value;
        if (!/^[0-7]{3}$/.test(m)) return void ($('.out', root).innerHTML = err('Use three digits from 0 to 7, such as 640.'));
        boxes.forEach(b => b.checked = !!(m[b.dataset.w] & b.dataset.v));
        const sym = [...m].map(d => (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-') + (d & 1 ? 'x' : '-')).join(''), list = [];
        if (m[2] & 2) list.push(['bad', 'Anyone on the machine can change this', 'If root ever runs it, that’s a way in. Try ' + m.slice(0, 2) + (m[2] & 5) + '.']);
        else list.push(['ok', 'Other users can’t change it', m === '600' || m === '400' ? 'Right for private keys. SSH insists on it.' : 'Good default.']);
        if (m[0] & 1) list.push(['ok', 'Still says “Permission denied”?', 'The filesystem may be mounted noexec, or you may lack run permission on a parent folder.']);
        $('.out', root).innerHTML = `<pre class="dump big">chmod ${m} file     -${sym}</pre><ul class="notes">${notes(list)}</ul>`;
      };
      boxes.forEach(b => b.addEventListener('change', () => { oct.value = [0, 1, 2].map(w => boxes.filter(x => +x.dataset.w === w && x.checked).reduce((t, x) => t + +x.dataset.v, 0)).join(''); draw(); }));
      oct.addEventListener('input', draw);
      oct.value = '750'; draw();
    } }
];
