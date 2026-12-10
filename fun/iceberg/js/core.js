/* Iceberg core: icons, memo store, theme tracking, ink drawing helpers. */
(function () {
  'use strict';
  const C = { bg: '#1A4277', deep: '#143563', ink: '#F4F1E6', sun: '#F5D88A', seal: '#FF8A6E', wash: '#9DB6D8', muted: '#C9D6EA',
    inkRGB: '244,241,230', sunRGB: '245,216,138', washRGB: '157,182,216', sealRGB: '255,138,110', bgRGB: '26,66,119' };

  /* ---------- the Thaw icon set, hand-drawn through a displacement filter ---------- */
  const ICONS = {
    sea: '<path d="M3 16l4.5-8 3 4.5 2.5-4 5 7.5"/><path d="M2 19.5h20"/>',
    atlas: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4" ry="9"/>',
    braid: '<path d="M8 3c0 4.5 8 4.5 8 9s-8 4.5-8 9"/><path d="M16 3c0 4.5-8 4.5-8 9s8 4.5 8 9"/>',
    murmur: '<path d="M3 10l3 2 3-2M10 15l3 2 3-2M14 6l3 2 3-2"/>',
    voice: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>',
    listen: '<path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    type: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h1M11 10h1M15 10h1M7 14h10"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    send: '<path d="M4 12L20 4l-5 16-3.5-6.5z"/><path d="M11.5 13.5L20 4"/>',
    play: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    hand: '<path d="M9 21.5V8.5a1.9 1.9 0 0 1 3.8 0V14l4.9.9c1.5.4 2.3 1.5 2.1 3L19 21.5z"/>',
    glint: '<path d="M12 3l1.9 7.1L21 12l-7.1 1.9L12 21l-1.9-7.1L3 12l7.1-1.9z"/>'
  };
  function icon(name, size) {
    size = size || 24;
    return '<svg class="ico" aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><g filter="url(#wob)">' + (ICONS[name] || '') + '</g></svg>';
  }
  function paintIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach((el) => {
      const big = el.closest('.stamp.big') ? 30 : el.closest('.stamp') ? 26 : el.closest('.mark') ? 26 : 22;
      el.innerHTML = icon(el.dataset.icon, big);
    });
  }

  /* ---------- seeded random ---------- */
  function mulberry(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* ---------- themes: a small concept lexicon, then recurring nouns ---------- */
  const LEXICON = {
    Water: ['water', 'canal', 'river', 'pier', 'rain', 'sea', 'storm', 'ocean', 'boat', 'boats', 'lake', 'wave', 'waves', 'tide'],
    Cooking: ['rice', 'cooking', 'cook', 'soup', 'ginger', 'dumpling', 'dumplings', 'kitchen', 'recipe', 'dinner', 'noodles', 'bread'],
    Home: ['home', 'apartment', 'house', 'place', 'move', 'moving', 'room'],
    Birds: ['heron', 'bird', 'birds', 'gull', 'crow', 'heron!', 'starling'],
    Work: ['chapter', 'studio', 'draft', 'work', 'deadline', 'project', 'writing']
  };
  const WORD2THEME = {};
  Object.keys(LEXICON).forEach((t) => LEXICON[t].forEach((w) => { WORD2THEME[w] = t; }));
  const STOP = new Set(['i', 'it', 'thing', 'things', 'way', 'time', 'day', 'today', 'something', 'nothing', 'lot', 'one', 'part', 'kind', 'you', 'me', 'we', 'side', 'sides', 'friend']);
  const clean = (w) => w.toLowerCase().replace(/[^a-z']/g, '');

  function tokenize(text) {
    return text.split(/\s+/).filter(Boolean).map((raw) => ({ raw, key: clean(raw) }));
  }
  function nounsOf(text) {
    try {
      const doc = window.nlp(text);
      return doc.match('#Noun').not('#Pronoun').not('#Possessive').json().map((j) => clean(j.terms[0].normal || j.text)).filter((w) => w && !STOP.has(w) && w.length > 2);
    } catch (_) { return []; }
  }
  function themesOf(text, extraCounts) {
    const out = new Set();
    tokenize(text).forEach((t) => { if (WORD2THEME[t.key]) out.add(WORD2THEME[t.key]); });
    nounsOf(text).forEach((n) => { if (!WORD2THEME[n] && extraCounts) out.add('~' + n); });
    return Array.from(out);
  }

  /* ---------- the store ---------- */
  const SEED = [
    ['jun', 'Saw the heron on the canal wall again. It never moves when the boats pass.', 9],
    ['you', 'Burned the rice again. Cooking for one is harder than cooking for two.', 8],
    ['jun', 'Made your soup recipe tonight. Too much ginger, still good.', 7],
    ['you', 'Rain on the studio roof all afternoon. I got nothing done and did not mind.', 6],
    ['jun', 'Finished the chapter I was stuck on. Celebrated with dumplings.', 5],
    ['you', 'Walked the pier at night. The water was so loud.', 4],
    ['jun', 'Looked at an apartment near the river. Too small, great light.', 3],
    ['you', 'Thinking about home a lot. Not the place, the feeling.', 2]
  ];
  const SCRIPTS = [
    'There was a heron at the pier today. I think it followed me home.',
    'Finally finished the draft at the studio. Celebrated with burnt rice, as usual.',
    'I miss the sound of your kitchen. Rain again here, the whole night.'
  ];
  const REPLIES = [
    'A heron! Ours has a friend now. I will look for it on the canal tomorrow.',
    'So proud of you. Cook with me when you visit, the river apartment has a real kitchen.',
    'Rain here too. Same storm, different sides of it.'
  ];

  const store = { memos: [], next: 1, listeners: [], unread: null };
  function makeMemo(who, text, daysAgo) {
    const m = { id: store.next++, who, text, words: tokenize(text), at: Date.now() - (daysAgo || 0) * 864e5 };
    m.themes = themesOf(text, true);
    return m;
  }
  SEED.forEach(([who, text, d]) => store.memos.push(makeMemo(who, text, d)));

  /* A theme emerges when both people have said it and it has come up at least three times. */
  function themeStats() {
    const map = new Map();
    store.memos.forEach((m) => m.themes.forEach((t) => {
      if (!map.has(t)) map.set(t, { name: t, label: t[0] === '~' ? t.slice(1)[0].toUpperCase() + t.slice(2) : t, count: 0, you: 0, jun: 0, memos: [] });
      const s = map.get(t); s.count++; s[m.who]++; s.memos.push(m);
    }));
    const all = Array.from(map.values());
    all.forEach((s) => { s.emerged = s.you > 0 && s.jun > 0 && s.count >= 3; });
    return all;
  }
  function emerged() { return themeStats().filter((s) => s.emerged).sort((a, b) => b.count - a.count).slice(0, 15); }
  function themeWord(word, themeName) {
    if (!themeName) return !!WORD2THEME[word.key];
    if (themeName[0] === '~') return word.key === themeName.slice(1);
    return WORD2THEME[word.key] === themeName;
  }

  /* ---------- ink: polylines that boil like hand-drawn animation ---------- */
  function jit(i, tick, amt) { const h = hash(i + ':' + tick); return ((h % 1000) / 1000 - 0.5) * amt; }
  function inkLine(ctx, pts, opts) {
    const o = Object.assign({ tick: 0, amt: 1.6, closed: false, width: 1.6, color: 'rgba(' + C.inkRGB + ',1)', salt: 0 }, opts || {});
    if (pts.length < 2) return;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const x = pts[i][0] + jit(o.salt * 997 + i * 2, o.tick, o.amt), y = pts[i][1] + jit(o.salt * 997 + i * 2 + 1, o.tick, o.amt);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    if (o.closed) ctx.closePath();
    ctx.strokeStyle = o.color; ctx.lineWidth = o.width; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke();
  }
  function smoothClosed(pts, steps) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    return out;
  }
  function pathFrom(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); }
  function waterline(ctx, W, y, tick, t, opts) {
    const o = Object.assign({ color: 'rgba(' + C.inkRGB + ',.95)', width: 1.6, amp: 2.6 }, opts || {});
    const pts = [];
    for (let x = -10; x <= W + 10; x += 12) pts.push([x, y + Math.sin(x * 0.045 + t * 0.0012) * o.amp]);
    inkLine(ctx, pts, { tick, amt: 1.2, color: o.color, width: o.width, salt: 7 });
  }
  function hatch(ctx, W, y0, y1, step, tick, color, salt) {
    for (let y = y0; y < y1; y += step) inkLine(ctx, [[-4, y], [W * 0.5, y + 0.6], [W + 4, y]], { tick, amt: 1.4, color, width: 1, salt: salt + y });
  }

  window.Ice = { C, icon, paintIcons, mulberry, hash, store, makeMemo, themeStats, emerged, themeWord, tokenize, SCRIPTS, REPLIES, inkLine, smoothClosed, pathFrom, waterline, hatch, jit };
})();
