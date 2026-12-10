/* Iceberg prototype: speak a memo, send it, watch shared themes emerge. */
(function () {
  'use strict';
  const Ice = window.Ice, { C, store, emerged, themeWord, makeMemo, SCRIPTS, REPLIES } = Ice;
  gsap.registerPlugin(Draggable, InertiaPlugin, CustomEase, CustomWiggle);
  CustomWiggle.create('nudge', { wiggles: 5, type: 'easeOut' });
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s);
  Ice.paintIcons();

  const stage = $('#stage'), canvas = $('#scene'), ctx = canvas.getContext('2d');
  const labels = $('#labels'), chunk = $('#chunk'), chunkArt = $('#chunkArt'), hint = $('#hint');
  const live = $('#live'), wordsEl = $('#words'), wave = $('#wave'), wctx = wave.getContext('2d');
  const sheet = $('#sheet'), memosEl = $('#memos'), sheetTitle = $('#sheetTitle');
  const speakBtn = $('#speakBtn'), listenBtn = $('#listenBtn'), typeBtn = $('#typeBtn'), badge = $('#badge');
  const typebar = $('#typebar'), typeIn = $('#typeIn');
  let W = 0, H = 0, scene = null, focus = null, pending = null, scriptAt = 0, replyAt = 0, hinted = false;

  /* ---------- shared effects: words falling as snow, ink splashes, flights ---------- */
  const fx = {
    parts: [],
    snow(text, who) { const h = scene.chunkHome(); this.parts.push({ k: 'snow', text, x: h[0] + (Math.random() - 0.5) * 90, y: -10, tx: h[0], ty: h[1], t: 0, life: 1.6 + Math.random() * 0.4, who }); },
    splash(x, y, n) { for (let i = 0; i < (n || 14); i++) { const a = -Math.PI * (0.15 + 0.7 * Math.random()); const sp = 1.5 + Math.random() * 3.5; this.parts.push({ k: 'drop', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.9 + Math.random() * 0.5 }); } },
    flight(x0, y0, x1, y1, color, done) { const p = { k: 'fly', x0, y0, x1, y1, color, u: 0 }; this.parts.push(p); gsap.to(p, { u: 1, duration: 0.9, ease: 'power2.inOut', onComplete: () => { p.dead = true; done && done(); } }); },
    draw(dt) {
      this.parts = this.parts.filter((p) => !p.dead);
      for (const p of this.parts) {
        if (p.k === 'snow') {
          p.t += dt / 1000; const u = Math.min(1, p.t / p.life), e = u * u;
          const x = p.x + (p.tx - p.x) * e + Math.sin(p.t * 3 + p.x) * 10 * (1 - u), y = p.y + (p.ty - p.y) * e;
          ctx.font = 'italic 400 15px Fraunces, Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillStyle = 'rgba(' + (p.who === 'jun' ? C.sunRGB : C.inkRGB) + ',' + (1 - u * 0.7) + ')'; ctx.fillText(p.text, x, y);
          if (u >= 1) p.dead = true;
        } else if (p.k === 'drop') {
          p.t += dt / 1000; p.x += p.vx; p.y += p.vy; p.vy += 0.18;
          ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 7); ctx.fillStyle = 'rgba(' + C.inkRGB + ',' + Math.max(0, 1 - p.t / p.life) + ')'; ctx.fill();
          if (p.t > p.life) p.dead = true;
        } else if (p.k === 'fly') {
          const u = p.u, mx = (p.x0 + p.x1) / 2, my = Math.min(p.y0, p.y1) - 80;
          const x = (1 - u) * (1 - u) * p.x0 + 2 * (1 - u) * u * mx + u * u * p.x1, y = (1 - u) * (1 - u) * p.y0 + 2 * (1 - u) * u * my + u * u * p.y1;
          ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fillStyle = p.color; ctx.fill();
          ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.strokeStyle = p.color; ctx.globalAlpha = 0.4; ctx.lineWidth = 1.2; ctx.stroke(); ctx.globalAlpha = 1;
        }
      }
    }
  };

  /* ---------- canvas sizing and the frame loop ---------- */
  function resize() {
    const r = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    Object.values(window.Scenes).forEach((s) => s.resize(W, H));
    placeChunk(false);
    sizeWave();
  }
  function sizeWave() { const dpr = Math.min(2, window.devicePixelRatio || 1), wr = wave.getBoundingClientRect(); if (!wr.width) return; wave.width = Math.round(wr.width * dpr); wave.height = Math.round(wr.height * dpr); wctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(50, now - last); last = now;
    const tick = reduce ? 0 : Math.floor(now / 170);
    ctx.clearRect(0, 0, W, H);
    scene.draw(ctx, now, tick);
    fx.draw(dt);
    drawTags(now);
    drawWave(now);
    requestAnimationFrame(frame);
  }

  /* ---------- theme tags placed in the scene ---------- */
  const tagEls = new Map();
  function drawTags(now) {
    const list = scene.tags(now), seen = new Set();
    const stats = new Map(emerged().map((s) => [s.name, s]));
    const row = list.filter((t) => t.anchor === 'row' && t.show);
    let rowX = [];
    if (row.length) {
      // lay row tags across the top, spaced by their widths, and tie each to its point with a drawn leader
      const widths = row.map((t) => { const el = ensureTag(t.name); el.querySelector('.l').textContent = stats.get(t.name).label; el.querySelector('.n').textContent = stats.get(t.name).count; return el.offsetWidth; });
      const total = widths.reduce((a, b) => a + b, 0) + 8 * (row.length - 1);
      const rows = total > W - 24 ? 2 : 1;
      row.forEach((t, i) => { t.rowIndex = rows === 2 ? i % 2 : 0; });
      [0, 1].forEach((r) => {
        const items = row.filter((t) => t.rowIndex === r), ws = items.map((t) => widths[row.indexOf(t)]);
        const tw = ws.reduce((a, b) => a + b, 0) + 8 * (items.length - 1);
        let x = Math.max(12, W / 2 - tw / 2);
        items.forEach((t, j) => { t.px = x; t.py = 12 + r * 44; t.pw = ws[j]; x += ws[j] + 8; });
      });
      row.forEach((t) => {
        if (t.lead === false) return;
        const sx = t.px + t.pw / 2, sy = t.py + 38, ex = t.x, ey = t.y + 4;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx, (sy + ey) / 2, ex, ey);
        ctx.strokeStyle = 'rgba(' + (focus === t.name ? C.sunRGB : C.inkRGB) + ',' + (focus && focus !== t.name ? 0.25 : 0.8) + ')'; ctx.lineWidth = 1.2; ctx.setLineDash([2, 4]); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(ex, ey, 3, 0, 7); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
      });
    }
    list.forEach((tg) => {
      const s = stats.get(tg.name); if (!s) return; seen.add(tg.name);
      const el = ensureTag(tg.name);
      el.querySelector('.l').textContent = s.label; el.querySelector('.n').textContent = s.count;
      el.setAttribute('aria-pressed', focus === tg.name ? 'true' : 'false');
      el.style.visibility = tg.show ? 'visible' : 'hidden';
      const w = el.offsetWidth, h = el.offsetHeight;
      let x, y;
      if (tg.anchor === 'row' && tg.px != null) { x = tg.px; y = tg.py; }
      else { x = tg.anchor === 'left' ? tg.x : tg.x - w / 2; y = tg.anchor === 'left' ? tg.y - h / 2 : tg.y - h; }
      x = Math.max(8, Math.min(W - w - 8, x)); y = Math.max(6, Math.min(H - h - 6, y));
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    });
    tagEls.forEach((el, name) => { if (!seen.has(name)) { el.remove(); tagEls.delete(name); } });
  }
  function ensureTag(name) {
    let el = tagEls.get(name);
    if (!el) {
      el = document.createElement('button'); el.type = 'button'; el.className = 'tag'; el.setAttribute('aria-pressed', 'false');
      el.innerHTML = '<span class="l"></span><span class="n"></span>';
      el.addEventListener('click', () => openTheme(name));
      labels.appendChild(el); tagEls.set(name, el);
    }
    return el;
  }

  /* ---------- routing between the four directions ---------- */
  function route() {
    const name = (location.hash || '#berg').slice(1);
    const next = window.Scenes[name] || window.Scenes.berg;
    if (scene && scene.focus) scene.focus(null);
    scene = next; focus = null; closeSheet();
    document.querySelectorAll('.tabs a').forEach((a) => { if (a.dataset.scene === scene.name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    tagEls.forEach((el) => el.remove()); tagEls.clear();
    chunkArt.innerHTML = scene.chunkArt();
    placeChunk(false);
    if (!reduce) { gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 0.6 }); if (scene.intro) requestAnimationFrame(() => scene.intro()); }
  }
  window.addEventListener('hashchange', route);

  /* ---------- drag on the scene: turn the berg, spin the globe, scroll the braid ---------- */
  let sceneDrag = false;
  canvas.addEventListener('pointerdown', (e) => { const r = stage.getBoundingClientRect(); sceneDrag = true; scene.drag.start(e.clientX - r.left, e.clientY - r.top); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
  canvas.addEventListener('pointermove', (e) => { if (!sceneDrag) return; const r = stage.getBoundingClientRect(); scene.drag.move(e.clientX - r.left, e.clientY - r.top); });
  ['pointerup', 'pointercancel'].forEach((t) => canvas.addEventListener(t, () => { if (sceneDrag) { sceneDrag = false; scene.drag.end(); } }));

  /* ---------- 1. Speak: hold to record; the words fall as you say them ---------- */
  let rec = null;
  function startSpeak() {
    if (rec || pending) { if (pending) gsap.fromTo(chunk, { rotation: 0 }, { rotation: 10, duration: 0.6, ease: 'nudge' }); return; }
    closeSheet(); typebar.hidden = true; typeBtn.setAttribute('aria-pressed', 'false');
    const script = SCRIPTS[scriptAt % SCRIPTS.length];
    rec = { words: [], script: Ice.tokenize(script), i: 0, t0: performance.now(), amp: 0, timer: null };
    speakBtn.classList.add('on'); live.hidden = false; wordsEl.innerHTML = '';
    if (!reduce) gsap.fromTo(live, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' });
    tryMic(); sizeWave();
    const prog = speakBtn.querySelector('.prog circle');
    gsap.fromTo(prog, { strokeDashoffset: 289 }, { strokeDashoffset: 0, duration: 12, ease: 'none' });
    rec.timer = setInterval(() => {
      if (!rec) return;
      if (rec.i >= rec.script.length) { stopSpeak(); return; }
      addWord(rec.script[rec.i++]);
    }, 360);
    addWord(rec.script[rec.i++]);
  }
  function addWord(w) {
    rec.words.push(w);
    const span = document.createElement('span'); span.className = 'w' + (themeWord(w) ? ' theme' : ''); span.textContent = w.raw;
    wordsEl.appendChild(span);
    if (!reduce) gsap.from(span, { y: 10, opacity: 0, duration: 0.35, ease: 'power2.out' });
    fx.snow(w.raw, 'you');
  }
  function stopSpeak() {
    if (!rec) return;
    clearInterval(rec.timer); stopMic();
    const words = rec.words; rec = null;
    speakBtn.classList.remove('on');
    gsap.killTweensOf(speakBtn.querySelector('.prog circle')); gsap.set(speakBtn.querySelector('.prog circle'), { strokeDashoffset: 289 });
    if (words.length < 3) { gsap.to(live, { opacity: 0, duration: 0.25, onComplete: () => { live.hidden = true; gsap.set(live, { opacity: 1 }); } }); return; }
    scriptAt++;
    const text = words.map((w) => w.raw).join(' ');
    makePending(makeMemo('you', text, 0));
    setTimeout(() => gsap.to(live, { opacity: 0, duration: 0.4, onComplete: () => { live.hidden = true; gsap.set(live, { opacity: 1 }); } }), 900);
  }
  speakBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); startSpeak(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => speakBtn.addEventListener(t, () => { if (rec && performance.now() - rec.t0 > 250) stopSpeak(); }));
  speakBtn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (rec) stopSpeak(); else startSpeak(); } });

  /* the microphone is used for level only when the page is allowed to; otherwise the level is drawn from the words */
  let mic = null;
  async function tryMic() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ac = new (window.AudioContext || window.webkitAudioContext)(), src = ac.createMediaStreamSource(stream), an = ac.createAnalyser();
      an.fftSize = 256; src.connect(an); mic = { stream, ac, an, buf: new Uint8Array(an.fftSize) };
    } catch (_) { mic = null; }
  }
  function stopMic() { if (mic) { mic.stream.getTracks().forEach((t) => t.stop()); mic.ac.close(); mic = null; } }
  const levels = new Array(48).fill(0);
  function drawWave(now) {
    if (live.hidden) return;
    let a = 0;
    if (rec) {
      if (mic) { mic.an.getByteTimeDomainData(mic.buf); let s = 0; for (const v of mic.buf) s += Math.abs(v - 128); a = Math.min(1, s / mic.buf.length / 30); }
      else a = 0.25 + 0.55 * Math.abs(Math.sin(now / 140)) * (0.6 + 0.4 * Math.sin(now / 53));
    }
    levels.push(a); levels.shift();
    const w = wave.clientWidth, h = wave.clientHeight; wctx.clearRect(0, 0, w, h);
    const bw = w / levels.length;
    levels.forEach((v, i) => { const bh = Math.max(2, v * h); wctx.fillStyle = 'rgba(' + (rec ? C.sealRGB : C.inkRGB) + ',' + (0.35 + 0.65 * (i / levels.length)) + ')'; wctx.fillRect(i * bw + 1, (h - bh) / 2, Math.max(1.5, bw - 3), bh); });
  }

  /* ---------- 2. Send: drag the new memo into the scene ---------- */
  function placeChunk(animate) {
    if (!scene) return;
    const h = scene.chunkHome();
    const x = h[0] - 38, y = h[1] - 32;
    if (animate) gsap.to(chunk, { x, y, rotation: 0, scale: 1, duration: 1, ease: 'elastic.out(1,0.45)' });
    else gsap.set(chunk, { x, y });
  }
  function makePending(memo) {
    pending = memo; chunk.hidden = false; chunkArt.innerHTML = scene.chunkArt(); placeChunk(false);
    gsap.fromTo(chunk, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(2.2)' });
    if (!reduce) gsap.to(chunkArt, { y: -4, duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    if (!hinted) setTimeout(showHint, 1400);
  }
  function showHint() {
    if (!pending || hinted) return; hinted = true;
    const h = scene.chunkHome(), d = scene.dropPoint(pending);
    hint.hidden = false;
    gsap.timeline({ onComplete: () => { hint.hidden = true; } })
      .set(hint, { x: h[0] - 4, y: h[1] + 6, opacity: 0 })
      .to(hint, { opacity: 1, duration: 0.3 })
      .to(hint, { x: d[0] - 4, y: d[1] + 6, duration: 1.2, ease: 'power2.inOut' })
      .to(hint, { opacity: 0, duration: 0.3 })
      .set(hint, { x: h[0] - 4, y: h[1] + 6 })
      .to(hint, { opacity: 1, duration: 0.3 })
      .to(hint, { x: d[0] - 4, y: d[1] + 6, duration: 1.2, ease: 'power2.inOut' })
      .to(hint, { opacity: 0, duration: 0.3 });
  }
  InertiaPlugin.track(chunk, 'x,y');
  Draggable.create(chunk, {
    type: 'x,y', bounds: stage, zIndexBoost: false,
    onPress() { gsap.killTweensOf(chunk); hint.hidden = true; },
    onDragEnd() {
      const vx = InertiaPlugin.getVelocity(chunk, 'x'), vy = InertiaPlugin.getVelocity(chunk, 'y');
      const cx = this.x + 38, cy = this.y + 32, px = cx + vx * 0.25, py = cy + vy * 0.25;
      if (scene.accepts(cx, cy) || scene.accepts(px, py)) send(); else placeChunk(true);
    },
    onClick() { send(); }
  });
  function send() {
    if (!pending) return;
    const memo = pending; pending = null;
    const d = scene.dropPoint(memo);
    gsap.killTweensOf(chunkArt); gsap.set(chunkArt, { y: 0 });
    gsap.to(chunk, { x: d[0] - 38, y: d[1] - 32, scale: 0.35, opacity: 0, duration: 0.55, ease: 'power2.in', onComplete: () => { chunk.hidden = true; gsap.set(chunk, { scale: 1, opacity: 1 }); land(memo, d[0], d[1]); } });
    setTimeout(arriveReply, 3600);
  }
  function land(memo, x, y) {
    const before = new Set(emerged().map((s) => s.name));
    store.memos.push(memo);
    scene.absorb(memo, x, y, fx);
    const sp = scene.splashAt(); fx.splash(x, y, 16);
    const fresh = emerged().filter((s) => !before.has(s.name));
    fresh.forEach((s, i) => setTimeout(() => celebrate(s.name), 1000 + i * 900));
  }
  function celebrate(name) {
    Object.values(window.Scenes).forEach((s) => { if (s !== scene && s.onEmerge && s.name !== 'murmur') s.onEmerge(name); });
    scene.onEmerge(name);
    const sp = scene.splashAt(); fx.splash(sp[0], sp[1], 26);
    setTimeout(() => { const el = tagEls.get(name); if (el) { el.classList.add('fresh'); gsap.fromTo(el, { scale: 0.3 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1,0.4)' }); setTimeout(() => el.classList.remove('fresh'), 4000); } }, 700);
  }

  /* ---------- 3. Listen: Jun's memos arrive; tapping a theme plays both voices on it ---------- */
  function arriveReply() {
    if (store.unread) return;
    store.unread = makeMemo('jun', REPLIES[replyAt % REPLIES.length], 0); replyAt++;
    badge.hidden = false; gsap.fromTo(badge, { scale: 0 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
    gsap.fromTo(listenBtn.querySelector('.ring'), { rotation: 0 }, { rotation: 8, duration: 0.9, ease: 'nudge' });
  }
  listenBtn.addEventListener('click', () => {
    if (store.unread) {
      const m = store.unread; store.unread = null; badge.hidden = true;
      openSheet('Jun', [m], true, () => { const p = scene.junPoint(); land(m, p[0], p[1]); });
    } else openSheet('Latest', store.memos.slice(-6).reverse(), false);
  });
  function openTheme(name) {
    if (focus === name) { closeSheet(); return; }
    focus = name; scene.focus(name);
    const s = emerged().find((x) => x.name === name);
    openSheet(s ? s.label : name, s ? s.memos.slice().reverse() : [], false, null, name);
  }
  function openSheet(title, list, autoplay, after, theme) {
    sheetTitle.textContent = title; memosEl.innerHTML = '';
    list.forEach((m) => {
      const li = document.createElement('li'); li.className = 'memo ' + m.who;
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'play'; btn.setAttribute('aria-label', 'Play'); btn.innerHTML = Ice.icon('play', 20);
      const p = document.createElement('p');
      m.words.forEach((w) => { const s = document.createElement('span'); s.className = 'w' + (themeWord(w, theme) ? ' theme' : ''); s.textContent = w.raw + ' '; p.appendChild(s); });
      const meta = document.createElement('span'); meta.className = 'meta'; meta.textContent = (m.who === 'jun' ? 'Jun' : 'You') + ', ' + ago(m.at); p.appendChild(meta);
      btn.addEventListener('click', () => play(li, m));
      li.append(btn, p); memosEl.appendChild(li);
    });
    sheet.hidden = false;
    if (!reduce) gsap.fromTo(sheet, { yPercent: 100 }, { yPercent: 0, duration: 0.45, ease: 'power3.out' });
    if (autoplay && list[0]) play(memosEl.firstChild, list[0], after);
  }
  function ago(at) { const d = Math.round((Date.now() - at) / 864e5); return d <= 0 ? 'now' : d === 1 ? 'yesterday' : d + ' days ago'; }
  let playing = null;
  function play(li, m, after) {
    stopPlay();
    li.classList.add('playing'); const spans = li.querySelectorAll('.w'); let i = 0;
    const btn = li.querySelector('.play'); btn.innerHTML = Ice.icon('pause', 20); btn.setAttribute('aria-label', 'Pause');
    try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(m.text); u.rate = 1; u.pitch = m.who === 'jun' ? 1.2 : 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } } catch (_) {}
    playing = { li, timer: setInterval(() => {
      if (i > 0) spans[i - 1].classList.remove('on');
      if (i >= spans.length) { stopPlay(); after && after(); return; }
      spans[i].classList.add('on'); i++;
    }, 330) };
  }
  function stopPlay() {
    if (!playing) return; clearInterval(playing.timer);
    playing.li.classList.remove('playing'); playing.li.querySelectorAll('.w.on').forEach((s) => s.classList.remove('on'));
    const btn = playing.li.querySelector('.play'); btn.innerHTML = Ice.icon('play', 20); btn.setAttribute('aria-label', 'Play');
    try { window.speechSynthesis && speechSynthesis.cancel(); } catch (_) {}
    playing = null;
  }
  function closeSheet() {
    stopPlay();
    if (focus) { focus = null; scene && scene.focus(null); }
    if (sheet.hidden) return;
    if (reduce) { sheet.hidden = true; return; }
    gsap.to(sheet, { yPercent: 100, duration: 0.3, ease: 'power2.in', onComplete: () => { sheet.hidden = true; gsap.set(sheet, { yPercent: 0 }); } });
  }
  $('#sheetClose').addEventListener('click', closeSheet);

  /* ---------- Type: the same memo, in words ---------- */
  typeBtn.addEventListener('click', () => {
    const open = typebar.hidden; typebar.hidden = !open; typeBtn.setAttribute('aria-pressed', open ? 'true' : 'false');
    if (open) { closeSheet(); typeIn.focus(); }
  });
  typebar.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = typeIn.value.trim(); if (!text || pending) return;
    typeIn.value = ''; typebar.hidden = true; typeBtn.setAttribute('aria-pressed', 'false');
    Ice.tokenize(text).forEach((w, i) => setTimeout(() => fx.snow(w.raw, 'you'), i * 120));
    setTimeout(() => makePending(makeMemo('you', text, 0)), 300);
  });

  new ResizeObserver(resize).observe(stage);
  route(); resize();
  requestAnimationFrame(frame);
  window.__ice = { store, emerged, send: () => send(), speak: startSpeak, stop: stopSpeak, reply: arriveReply, openTheme };
})();
