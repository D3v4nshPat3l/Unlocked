// Page behaviour: workbench tabs, puzzles, library, saved kit, sound and embers.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { const v = JSON.parse(localStorage.getItem('kai-' + k)); return Array.isArray(v) ? v : []; } catch { return []; } },
    set(k, v) { try { localStorage.setItem('kai-' + k, JSON.stringify(v)); } catch {} }
  };
  let toastTimer;
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2400); };
  const copy = async (s, said = 'Copied') => {
    try { await navigator.clipboard.writeText(s); toast(said); }
    catch {
      const t = document.createElement('textarea');
      t.value = s; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
      const ok = document.execCommand('copy'); t.remove();
      toast(ok ? said : 'Your browser blocked copying');
    }
  };

  /* ---------------- workbench */
  const tabs = $('#tabs'), panels = $('#panels');
  tabs.innerHTML = BENCH.map(t => `<button type="button" role="tab" id="tab-${t.id}" aria-controls="panel-${t.id}">${t.name}</button>`).join('');
  panels.innerHTML = BENCH.map(t => `<div role="tabpanel" id="panel-${t.id}" aria-labelledby="tab-${t.id}" hidden></div>`).join('');
  function openTool(id, given) {
    const tool = BENCH.find(t => t.id === id), panel = $('#panel-' + id);
    for (const t of BENCH) {
      const on = t === tool, b = $('#tab-' + t.id);
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#panel-' + t.id).hidden = !on;
    }
    const b = $('#tab-' + id);
    tabs.scrollTo({ left: b.offsetLeft - tabs.offsetLeft - 40 });
    if (panel.dataset.on && given === undefined) return;
    // a fresh body, so listeners from an earlier load go with it
    const body = document.createElement('div');
    body.innerHTML = `<h3>${tool.name}</h3><p>${tool.what}</p>${tool.html}`;
    panel.replaceChildren(body);
    panel.dataset.on = 1;
    tool.open(body, given);
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) openTool(b.id.slice(4)); });
  tabs.addEventListener('keydown', e => {
    const i = BENCH.findIndex(t => 'tab-' + t.id === document.activeElement.id), n = BENCH.length;
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
    if (i < 0 || to === undefined) return;
    e.preventDefault();
    const t = BENCH[(to + n) % n];
    openTool(t.id); $('#tab-' + t.id).focus();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('.copy');
    if (b) copy(b.dataset.copy ?? b.parentElement.querySelector('code, dd').textContent, b.dataset.said);
  });

  /* ---------------- puzzles */
  const L = logLine;
  const caseLog = [
    L('198.51.100.23', '02:10:41', 'GET /login', 200, 1822), L('192.0.2.44', '02:10:58', 'GET /wp-login.php', 404, 153, 'curl/8.5.0'),
    L('192.0.2.44', '02:10:59', 'GET /phpmyadmin/', 404, 153, 'curl/8.5.0'), L('198.51.100.23', '02:11:02', 'POST /login', 401, 512),
    ...['04', '05', '07', '08', '10', '11'].map(s => L('203.0.113.77', '02:11:' + s, 'POST /login', 401, 512, 'python-requests/2.32')),
    L('198.51.100.23', '02:11:15', 'POST /login', 302, 0), L('203.0.113.77', '02:11:16', 'POST /login', 302, 0, 'python-requests/2.32'),
    L('192.0.2.44', '02:11:20', 'GET /.env', 404, 153, 'curl/8.5.0'), L('203.0.113.77', '02:11:22', 'GET /admin/export.csv', 200, 88213, 'python-requests/2.32'),
    L('198.51.100.90', '02:12:01', 'GET /', 200, 5120)
  ].join('\n');
  const jwt = 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJndWVzdF80MSIsInJvbGUiOiJuaWdodF9zaGlmdF9hZG1pbiIsImlhdCI6MTc5Nzk4NDAwMH0.';
  const one = 'a2Fpe2VuY29kaW5nX2lzX25vdF9lbmNyeXB0aW9ufQ==', two = 'Nzg2ZTc2N2I2Nzc1NjU3MjcyNWY3OTZlNmM3MjY1NjY1ZjcxNzI3MjYzN2Q=';
  const photo = 'UEsDBBQAAAAAAABIl10QafTfSAAAAEgAAAAPAAAAbm90X2FfcGhvdG8udHh0VGhlIG5hbWUgc2FpZCAuanBnLiBUaGUgYnl0ZXMgc2FpZCBvdGhlcndpc2UuIGthaXt0cnVzdF9ieXRlc19ub3RfbmFtZXN9UEsBAhQAFAAAAAAAAEiXXRBp9N9IAAAASAAAAA8AAAAAAAAAAAAAAIABAAAAAG5vdF9hX3Bob3RvLnR4dFBLBQYAAAAAAQABAD0AAAB1AAAAAAA=';
  const CASES = [
    { name: 'The sticky note', story: 'Someone left this on a monitor and swore it was encrypted. It isn’t. What does it say?', show: one, tool: 'decode', given: one, ask: 'kai{…}', key: '53543c91a400b66309f9dcca29a7687a', hint: 'The = signs at the end are padding. Base64 does that.', why: 'Encoding only changes how data looks. Anyone can reverse it, no key needed.' },
    { name: 'Wrapped three times', story: 'Same office, a more careful person. They encoded the message, then did it again, twice.', show: two, tool: 'decode', given: two, ask: 'kai{…}', key: 'aa7e219616cd3f47a8ce02f1126ad06a', hint: 'Base64 on the outside, hex under that. The last layer only moves letters 13 places.', why: 'Three weak layers are still weak. Stacking encodings adds no secrecy.' },
    { name: 'The 2 a.m. login', story: 'The server log from last night. Three visitors look odd, but only one broke in. Which address?', show: caseLog, log: 1, tool: 'logs', given: caseLog, ask: 'An IP address', key: '4f1c7b94022370528bcf34e55f8dd678', hint: 'One visitor mistyped a password. One knocked on doors that weren’t there. The third kept guessing until it got a 302.', why: 'Many 401s and then a success, seconds apart, is what a working password attack looks like.' },
    { name: 'The forged pass', story: 'guest_41 shouldn’t be able to see the export page. Which role does this token claim?', show: jwt, tool: 'jwt', given: jwt, ask: 'The role', key: '79b4d6815f9a4119b35ebb45904f7a54', hint: 'The middle part of a JWT is readable by anyone. Then look at the algorithm.', why: 'With the algorithm set to “none”, nothing proves the token is real. A server must reject it.' },
    { name: 'Not a photo', story: 'holiday.jpg won’t open in any image viewer. Look at what it’s really made of and find the message inside.', show: 'holiday.jpg, 200 bytes', tool: 'hex', given: { data: photo, name: 'holiday.jpg' }, ask: 'kai{…}', key: 'e3bf7bd1b95a9177af7caeb0b2e237a0', hint: 'A file that starts with PK is a ZIP, whatever its name. Read the strings.', why: 'A file extension is only a label. The first few bytes are much harder to argue with.' }
  ];
  const solved = new Set(store.get('solved').filter(i => i in CASES));
  $('#cases').innerHTML = CASES.map((c, i) => `<article class="card case" id="case-${i}"><div class="top"><h3>${c.name}</h3><span class="lamp" aria-hidden="true"></span></div><p>${c.story}</p><pre class="dump${c.log ? ' log' : ''}" tabindex="0">${esc(c.show)}</pre><button type="button" class="btn ghost" data-load="${i}">Open in ${BENCH.find(t => t.id === c.tool).name}</button><form data-case="${i}"><label for="a-${i}">Answer for ${c.name}</label><input id="a-${i}" type="text" placeholder="${c.ask}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn">Check</button></form><p class="say" role="status"></p><details><summary>Need a hint?</summary><p>${c.hint}</p></details></article>`).join('');
  $('#share').href = 'https://x.com/intent/post?text=' + encodeURIComponent('Cracked all five puzzles on CyberKai Unlocked: a brute-force login, a forged token and a photo that wasn’t a photo.\n\nMade by @cobrasec1337\n\n#CyberSecurity #CTF #InfoSec');
  function showSolved() {
    CASES.forEach((c, i) => {
      const el = $('#case-' + i), yes = solved.has(i);
      if (yes && !el.classList.contains('solved')) $('.say', el).textContent = 'Solved. ' + c.why;
      if (!yes && el.classList.contains('solved')) { $('.say', el).textContent = ''; $('input', el).value = ''; }
      el.classList.toggle('solved', yes);
    });
    const n = solved.size;
    document.body.dataset.solved = n;
    $('#lamps').textContent = n ? n + ' of 5 lamps lit' : 'Solve a puzzle to light a lamp';
    $('#done').hidden = n < 5;
    document.dispatchEvent(new CustomEvent('kit:solved', { detail: n }));
  }
  $('#cases').addEventListener('submit', e => {
    e.preventDefault();
    const i = +e.target.dataset.case, v = $('input', e.target).value.trim().toLowerCase(), say = $('#case-' + i + ' .say');
    if (!v) return void (say.textContent = 'Type your answer first.');
    if (md5(utf8(v)) !== CASES[i].key) return void (say.textContent = 'Not that. Look again.');
    if (solved.has(i)) return;
    solved.add(i); store.set('solved', [...solved]); showSolved(); clunk();
  });
  $('#cases').addEventListener('click', e => {
    const b = e.target.closest('[data-load]');
    if (!b) return;
    const c = CASES[b.dataset.load];
    openTool(c.tool, c.given);
    $('#bench .bench').scrollIntoView();
    $('#tab-' + c.tool).focus({ preventScroll: true });
  });
  $('#reset').addEventListener('click', () => { solved.clear(); store.set('solved', []); showSolved(); $('#puzzles').scrollIntoView(); });

  /* ---------------- library */
  const CATS = { recon: 'Recon', osint: 'OSINT', network: 'Network', web: 'Web', forensics: 'Forensics', reversing: 'Reversing', crypto: 'Crypto and passwords', defence: 'Defence', labs: 'Practice labs' };
  const TASK = {
    recon: 'Set me one exercise on a domain I own, and tell me which findings matter and which are noise.',
    osint: 'Set me one exercise that uses only my own accounts or files, and show me how to check a result before I trust it.',
    network: 'Set me one exercise between two virtual machines I control, and describe what the traffic would look like to a defender.',
    web: 'Set me one exercise against OWASP Juice Shop running on my own machine, and explain how a developer would fix what I find.',
    forensics: 'Set me one exercise with a sample I can create safely myself, and show me how to write the finding down as evidence.',
    reversing: 'Set me one exercise with a tiny program I write and compile myself, and explain what I should see at each step.',
    crypto: 'Set me one exercise with test data I create myself, and explain what makes the weak version weak.',
    defence: 'Set me one exercise on my own machine that produces a real alert or finding, and explain how to tune out false positives.',
    labs: 'Help me set it up so it is never reachable from outside my own machine, then set me a first exercise.'
  };
  const prompt = t => `I'm learning ${t.name} (https://github.com/${t.repo}) for authorised security work and my own lab.\n\nWhat I know so far: ${t.what}.\nThe first command I plan to run:\n${t.cmd}\n\n1. Explain in plain words when I would choose this tool, and one good alternative.\n2. Break that command down piece by piece. If an option may differ between versions, say so and tell me how to check.\n3. Describe what normal output looks like and how to read it.\n4. List three mistakes beginners make with it.\n5. ${TASK[t.cat]}\n\nAsk me which operating system I use before giving install steps.`;
  const saved = new Set(store.get('kit').filter(r => TOOLS.some(t => t.repo === r)));
  const month = s => new Date(+s.slice(0, 4), s.slice(5) - 1).toLocaleDateString('en', { month: 'short', year: 'numeric' });
  const stars = n => n < 1000 ? String(n) : (n / 1000).toFixed(n < 99950 ? 1 : 0).replace('.0', '') + 'k';
  let cat = 'all', full = false;
  const [y, m, d] = CHECKED.split('-');
  $('#checked').textContent = new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  function drawCats() {
    const list = [['all', 'Everything', TOOLS.length], ...Object.entries(CATS).map(([k, v]) => [k, v, TOOLS.filter(t => t.cat === k).length]), ['saved', 'Saved', saved.size]];
    $('#cats').innerHTML = list.map(([k, v, n]) => `<button type="button" data-cat="${k}" aria-pressed="${k === cat}">${v} <span>${n}</span></button>`).join('');
  }
  function drawTools() {
    const words = $('#q').value.toLowerCase().split(/\s+/).filter(Boolean), by = $('#sort').value;
    const hits = TOOLS.filter(t => (cat === 'all' || (cat === 'saved' ? saved.has(t.repo) : t.cat === cat)) && words.every(w => `${t.name} ${t.repo} ${t.what} ${CATS[t.cat]}`.toLowerCase().includes(w)))
      .sort((a, b) => by === 'stars' ? b.stars - a.stars : by === 'pushed' ? b.pushed.localeCompare(a.pushed) || b.stars - a.stars : a.name.localeCompare(b.name));
    const list = full || words.length || cat !== 'all' ? hits : hits.slice(0, 12);
    $('#count').textContent = hits.length ? `Showing ${list.length} of ${hits.length}` : cat === 'saved' && !saved.size ? 'Nothing saved yet. Use the bookmark on any tool.' : 'No match. Try a shorter word or another category.';
    $('#tools').innerHTML = list.map(t => `<article class="card tool"><div class="top"><div><h3><a href="https://github.com/${t.repo}" target="_blank" rel="noopener">${esc(t.name)}</a></h3><span class="meta">${stars(t.stars)} stars, updated ${month(t.pushed)}</span></div><button type="button" class="save" data-save="${t.repo}" aria-pressed="${saved.has(t.repo)}" aria-label="Save ${esc(t.name)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h10v14l-5-4-5 4z"/></svg></button></div><p>${esc(t.what)}.</p><div class="cmd"><code tabindex="0">${esc(t.cmd)}</code><button type="button" class="copy" aria-label="Copy the ${esc(t.name)} command">Copy</button></div><div class="row"><button type="button" class="copy" data-said="Prompt copied. Paste it into any AI assistant" data-copy="${esc(prompt(t))}">Copy AI prompt</button><a class="copy" style="display:grid;place-items:center;text-decoration:none" data-link href="https://github.com/${t.repo}" target="_blank" rel="noopener">GitHub</a></div></article>`).join('');
    $('.more').hidden = list.length === hits.length;
    $('#all').textContent = `Show all ${hits.length}`;
  }
  function drawKit() {
    $('#kitline').textContent = saved.size ? `${saved.size} saved. Take them with you, commands and prompts included.` : `Bookmark the ones you want, or take all ${TOOLS.length} with commands and prompts.`;
  }
  $('#cats').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.cat; drawCats(); drawTools(); $(`#cats [data-cat=${cat}]`).focus(); });
  $('#q').addEventListener('input', drawTools);
  $('#sort').addEventListener('change', drawTools);
  $('#all').addEventListener('click', () => { full = true; drawTools(); $('#tools').children[12]?.querySelector('a').focus({ preventScroll: true }); });
  $('#tools').addEventListener('click', e => {
    const b = e.target.closest('.save');
    if (!b) return;
    const r = b.dataset.save, on = !saved.has(r);
    on ? saved.add(r) : saved.delete(r);
    b.setAttribute('aria-pressed', on);
    store.set('kit', [...saved]); drawCats(); drawKit();
    if (cat === 'saved') drawTools();
  });
  const markdown = () => {
    const list = saved.size ? TOOLS.filter(t => saved.has(t.repo)) : TOOLS;
    return `# My security kit\n\nFrom CyberKai Unlocked, repositories checked ${CHECKED}. Only test systems you own or have written permission to test.\n` + Object.entries(CATS).map(([k, v]) => {
      const some = list.filter(t => t.cat === k);
      return some.length ? `\n## ${v}\n` + some.map(t => `\n### [${t.name}](https://github.com/${t.repo})\n\n${t.what}.\n\n\`\`\`sh\n${t.cmd}\n\`\`\`\n\n<details><summary>AI prompt</summary>\n\n\`\`\`text\n${prompt(t)}\n\`\`\`\n\n</details>\n`).join('') : '';
    }).join('');
  };
  $('#kitcopy').addEventListener('click', () => copy(markdown(), 'Your kit is on the clipboard'));
  let framed = true;
  try { framed = self !== top; } catch {}
  if (framed) $('#kitsave').remove();          // embedded previews block downloads
  else $('#kitsave').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([markdown()], { type: 'text/markdown' }));
    a.download = 'security-kit.md'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); }
  });

  /* ---------------- where to start */
  const STEPS = [
    ['Build a safe lab', 'Run a broken web shop on your own machine, so you have something legal to attack.', [['Juice Shop', 'Juice Shop'], ['DVWA', 'DVWA']]],
    ['Learn to look', 'Find out what a machine is running before you touch anything. Read the output slowly.', [['Nmap', 'Nmap'], ['Wireshark', 'Wireshark']]],
    ['Break one thing', 'Pick one bug class. Do it by hand through a proxy first, then let a tool confirm it.', [['ZAP', 'ZAP'], ['ffuf', 'ffuf']]],
    ['Catch yourself', 'Attack your lab again, this time watching the logs. Much of defence work looks like this.', [['Suricata', 'Suricata'], ['Sigma', 'Sigma']]],
    ['Write it down', 'Post what you did, what failed and how to fix it. One honest write-up beats ten screenshots.', []]
  ];
  $('#steps').innerHTML = STEPS.map(([h, p, l]) => `<li><h3>${h}</h3><p>${p}</p>${l.map(([n, q]) => `<a href="#library" data-find="${q}">${n}</a>`).join('') || '<a href="https://v3n0m.medium.com" target="_blank" rel="noopener">See mine on Medium</a>'}</li>`).join('');
  $('#steps').addEventListener('click', e => { const a = e.target.closest('[data-find]'); if (!a) return; $('#q').value = a.dataset.find; cat = 'all'; drawCats(); drawTools(); });

  /* ---------------- sound, made in the browser */
  let ac, bed;
  const noise = secs => { const b = ac.createBuffer(1, ac.sampleRate * secs, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; };
  const sounding = () => $('#sound').getAttribute('aria-pressed') === 'true';
  function clunk() {
    if (!ac || !sounding()) return;
    const t = ac.currentTime;
    [[92, .5, .5], [410, .12, .22], [1130, .07, .3], [1890, .05, .18]].forEach(([f, v, len]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .8, t + len);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
    });
    const n = noise(.08), g = ac.createGain(); g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.0001, t + .08); n.connect(g).connect(ac.destination); n.start(t);
  }
  $('#sound').addEventListener('click', async () => {
    const on = !sounding();
    if (on) {
      try {
        ac ||= new AudioContext(); await ac.resume();
        if (!bed) {
          bed = ac.createGain(); bed.gain.value = 0; bed.connect(ac.destination);
          for (const [f, v] of [[55, .09], [82.6, .05], [110.4, .025]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g).connect(bed); o.start(); }
          const n = noise(6), lp = ac.createBiquadFilter(), g = ac.createGain(); n.loop = true; lp.type = 'lowpass'; lp.frequency.value = 320; g.gain.value = .09; n.connect(lp).connect(g).connect(bed); n.start();
        }
      } catch { return toast('Sound isn’t available here'); }
    }
    bed.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, .4);
    $('#sound').setAttribute('aria-pressed', on);
    $('#sound span').textContent = on ? 'Sound on' : 'Sound off';
    if (on) clunk();
  });
  document.addEventListener('visibilitychange', () => { if (ac && sounding()) document.hidden ? ac.suspend() : ac.resume(); });
  document.addEventListener('kit:snap', e => { $('#snap').textContent = e.detail ? 'Lock it' : 'Snap it open'; $('#lock').setAttribute('aria-label', 'A heavy steel padlock, ' + (e.detail ? 'sprung open, with light coming from its keyhole' : 'closed')); clunk(); });

  /* ---------------- embers */
  if (!still) {
    const cv = $('#embers'), c = cv.getContext('2d');
    let w, h, last = 0, bits = [];
    const spark = any => ({ x: Math.random() * w, y: any ? Math.random() * h : h + 10, r: .7 + Math.random() * 2, v: 14 + Math.random() * 38, s: Math.random() * 6.3, hue: 6 + Math.random() * 24 });
    const fit = () => { w = innerWidth; h = innerHeight; cv.width = w; cv.height = h; bits = Array.from({ length: w < 700 ? 22 : 52 }, () => spark(true)); };
    const run = now => {
      const dt = Math.min((now - last) / 1000, .05); last = now;
      c.clearRect(0, 0, w, h);
      bits.forEach((b, i) => {
        b.y -= b.v * dt; b.x += Math.sin(now / 1400 + b.s) * 14 * dt;
        if (b.y < -10) bits[i] = b = spark();
        const a = (.35 + .35 * Math.sin(now / 420 + b.s)) * Math.min(1, b.y / (h * .4) + .15);
        c.fillStyle = `hsla(${b.hue},100%,58%,${a * .22})`; c.beginPath(); c.arc(b.x, b.y, b.r * 3.2, 0, 7); c.fill();
        c.fillStyle = `hsla(${b.hue + 8},100%,66%,${a})`; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill();
      });
      if (!document.hidden) requestAnimationFrame(run);
    };
    let fw = 0;
    fit(); fw = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== fw || innerHeight > h) { fw = innerWidth; fit(); } });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); requestAnimationFrame(run); } });
    requestAnimationFrame(run);
  }

  openTool('decode');
  drawCats(); drawTools(); drawKit(); showSolved();
}
