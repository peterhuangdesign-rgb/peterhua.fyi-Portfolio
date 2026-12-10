/* Four central scenes for one memo stream. Each draws on the shared canvas and answers the same calls:
   resize, draw, chunkHome, chunkArt, accepts, dropPoint, absorb, junPoint, focus, onEmerge, tags, drag. */
(function () {
  'use strict';
  const { C, inkLine, smoothClosed, pathFrom, waterline, hatch, hash, store, emerged, themeStats } = window.Ice;
  const INK = (a) => 'rgba(' + C.inkRGB + ',' + a + ')', SUN = (a) => 'rgba(' + C.sunRGB + ',' + a + ')', WASH = (a) => 'rgba(' + C.washRGB + ',' + a + ')', BLUE = (a) => 'rgba(' + C.bgRGB + ',' + a + ')';
  const colorOf = (who, a) => (who === 'jun' ? SUN(a) : INK(a));
  const scenes = {};

  /* ======================================================================
     BERG: one iceberg built by both voices.
     New memos fall as snow and settle as layers at the top; older layers sink, thin and compress
     (snow to firn to ice). About nine tenths of the mass stays under the waterline. A theme both
     people keep returning to rises through the layers as a vein and breaks the surface as a spire.
     ====================================================================== */
  scenes.berg = (function () {
    let W = 0, H = 0;
    const st = { angle: 0, sink: 0, focus: null, grow: {}, layer: {}, dragX: null };
    let poly = [], geo = null;
    function themeOrder() { return emerged().map((s) => s.name); }
    function build(t) {
      const n = store.memos.length;
      const R = Math.min(W * 0.38, H * 0.31) * (0.82 + 0.18 * Math.min(1, n / 18));
      const cx = W * 0.56, wl = H * 0.4, cy = wl + 0.44 * R;
      const names = themeOrder();
      const m = names.length;
      const spires = names.map((name, k) => {
        const s = themeStats().find((x) => x.name === name);
        const g = st.grow[name] == null ? 1 : st.grow[name];
        const sx = cx + (m === 1 ? 0 : (k / (m - 1) - 0.5) * Math.min(1.25 * R, 0.42 * R * (m - 1)));
        return { name, sx, h: Math.min(0.85 * R, 0.34 * R + 0.06 * R * s.count) * g, w: 0.3 * R + 0.02 * R * Math.min(6, s.count), g };
      });
      const N = 140, pts = [];
      for (let i = 0; i < N; i++) {
        const th = (i / N) * Math.PI * 2, s = Math.sin(th), c = Math.cos(th);
        const r = 1 + 0.05 * Math.sin(3 * th + 1.3) + 0.035 * Math.sin(5 * th + 0.4);
        let x = cx + c * R * 1.02 * r, y = cy + s * R * 0.96 * r;
        if (s > 0) y += Math.pow(s, 3) * 0.2 * R;
        if (s < 0) {
          y += Math.pow(-s, 1.4) * 0.16 * R; // flatter dome under the spires
          for (const sp of spires) { const d = Math.abs(x - sp.sx) / sp.w; if (d < 1) y -= sp.h * Math.pow(1 - d, 1.7); }
        }
        pts.push([x, y]);
      }
      const bob = Math.sin(t / 900) * 3 + st.sink;
      const pivot = [cx, cy];
      const ca = Math.cos(st.angle), sa = Math.sin(st.angle);
      const rot = (p) => [pivot[0] + (p[0] - pivot[0]) * ca - (p[1] - pivot[1]) * sa, pivot[1] + (p[0] - pivot[0]) * sa + (p[1] - pivot[1]) * ca + bob];
      poly = pts.map(rot);
      const top = Math.min(...pts.map((p) => p[1])), bot = Math.max(...pts.map((p) => p[1]));
      const domeTop = cy - R * 0.96 - 0.16 * R;
      geo = { R, cx, cy, wl, rot, spires, top, bot, domeTop, bob };
      return geo;
    }
    function strata() {
      // newest first, from just under the dome top down to the keel; older layers are thinner
      const list = store.memos.slice().reverse(), n = list.length;
      const y0 = geo.domeTop + 0.1 * geo.R, y1 = geo.cy + 0.95 * geo.R;
      const weights = list.map((_, j) => 1 - 0.6 * (j / Math.max(1, n - 1)));
      const sum = weights.reduce((a, b) => a + b, 0);
      let y = y0;
      return list.map((m, j) => { const th = ((y1 - y0) * weights[j]) / sum; const out = { m, y: y + th * 0.5, th }; y += th; return out; });
    }
    function layerLine(L, p) {
      const pts = [], x0 = geo.cx - 1.3 * geo.R, x1 = geo.cx + 1.3 * geo.R, w = hash('L' + L.m.id) % 100 / 100;
      const xEnd = x0 + (x1 - x0) * p;
      for (let x = x0; x <= xEnd; x += 10) pts.push(geo.rot([x, L.y + Math.sin(x * 0.03 + w * 6) * 2.2 + (((x - geo.cx) / geo.R) ** 2) * 0.05 * geo.R]));
      return pts;
    }
    function draw(ctx, t, tick) {
      build(t);
      const { wl, R } = geo;
      // water
      ctx.fillStyle = 'rgba(20,53,99,.6)'; ctx.fillRect(0, wl, W, H - wl);
      hatch(ctx, W, wl + 16, H, 16, tick, INK(0.07), 3);
      // berg below the waterline: hatched like a cyanotype plate
      ctx.save(); ctx.beginPath(); ctx.rect(0, wl, W, H); ctx.clip();
      pathFrom(ctx, poly); ctx.fillStyle = 'rgba(31,80,140,.9)'; ctx.fill(); ctx.clip();
      hatch(ctx, W, geo.top - 10, geo.bot + 40, 6, tick, INK(0.16), 11);
      drawStrata(ctx, tick, true);
      drawVeins(ctx, tick, true);
      ctx.restore();
      // the tip: unexposed paper
      ctx.save(); ctx.beginPath(); ctx.rect(0, -50, W, wl + 50); ctx.clip();
      pathFrom(ctx, poly); ctx.fillStyle = INK(0.97); ctx.fill(); ctx.clip();
      drawStrata(ctx, tick, false);
      drawVeins(ctx, tick, false);
      ctx.restore();
      inkLine(ctx, poly.concat([poly[0]]), { tick, amt: 1.8, width: 1.9, color: INK(1), salt: 1 });
      waterline(ctx, W, wl, tick, t);
    }
    function drawStrata(ctx, tick, below) {
      const S = strata();
      S.forEach((L, j) => {
        const p = st.layer[L.m.id] == null ? 1 : st.layer[L.m.id];
        if (p <= 0) return;
        const has = st.focus && L.m.themes.includes(st.focus);
        const a = st.focus ? (has ? 1 : 0.15) : (below ? 0.55 - 0.3 * (j / S.length) : 0.55);
        const color = below ? colorOf(L.m.who, a) : (L.m.who === 'jun' ? 'rgba(184,134,11,' + a + ')' : BLUE(a));
        inkLine(ctx, layerLine(L, p), { tick, amt: 1.1, width: has ? 2.4 : Math.max(0.8, 1.4 - j * 0.05), color, salt: 50 + L.m.id });
      });
    }
    function drawVeins(ctx, tick, below) {
      const S = strata();
      geo.spires.forEach((sp, k) => {
        if (sp.g <= 0.02) return;
        const mine = S.filter((L) => L.m.themes.includes(sp.name)).sort((a, b) => b.y - a.y);
        const peakY = geo.domeTop - sp.h * 0.92 + 0.12 * geo.R;
        const raw = mine.map((L) => [sp.sx + (((hash(sp.name + L.m.id) % 100) / 100) - 0.5) * 0.5 * geo.R, L.y]);
        raw.push([sp.sx, peakY]);
        const pts = [];
        for (let i = 0; i < raw.length - 1; i++) { const a = raw[i], b = raw[i + 1]; for (let s2 = 0; s2 < 6; s2++) { const u = s2 / 6, bend = Math.sin(u * Math.PI) * (((hash(sp.name + i) % 100) / 100) - 0.5) * 0.18 * geo.R; pts.push([a[0] + (b[0] - a[0]) * u + bend, a[1] + (b[1] - a[1]) * u]); } }
        pts.push(raw[raw.length - 1]);
        const on = st.focus === sp.name, dim = st.focus && !on;
        const col = below ? (on ? SUN(1) : WASH(dim ? 0.25 : 0.95)) : (on ? 'rgba(184,134,11,1)' : BLUE(dim ? 0.2 : 0.6));
        inkLine(ctx, pts.map(geo.rot), { tick, amt: 1.4, width: on ? 3.4 : 2.6, color: col, salt: 300 + k });
        if (below) mine.forEach((L, i) => { const q = geo.rot(raw[i]); ctx.beginPath(); ctx.arc(q[0], q[1], on ? 3.4 : 2.4, 0, 7); ctx.fillStyle = col; ctx.fill(); });
      });
    }
    function peakOf(name) {
      const sp = geo && geo.spires.find((s) => s.name === name);
      if (!sp) return null;
      const c = geo.rot([sp.sx, geo.domeTop]);
      let best = null;
      poly.forEach((p) => { if (Math.abs(p[0] - c[0]) < 0.12 * geo.R && (!best || p[1] < best[1])) best = p; });
      return best ? [best[0], best[1] - 4] : c;
    }
    return {
      name: 'berg',
      resize(w, h) { W = w; H = h; build(0); },
      draw,
      chunkHome() { return [W * 0.14, H * 0.36 + 14]; },
      chunkArt() {
        return '<svg viewBox="0 0 76 64" aria-hidden="true"><defs><clipPath id="gA"><rect x="0" y="0" width="76" height="34"/></clipPath><clipPath id="gB"><rect x="0" y="34" width="76" height="40"/></clipPath><clipPath id="gS"><path d="M10 34 L20 18 L31 22 L40 8 L52 20 L64 26 L68 40 L56 56 L28 60 L12 50Z"/></clipPath></defs>'
          + '<g filter="url(#wob)"><path clip-path="url(#gA)" d="M10 34 L20 18 L31 22 L40 8 L52 20 L64 26 L68 40 L56 56 L28 60 L12 50Z" fill="#F4F1E6"/>'
          + '<g clip-path="url(#gS)"><path clip-path="url(#gB)" d="M0 38H76M0 44H76M0 50H76M0 56H76" stroke="#F4F1E6" stroke-opacity=".6" stroke-width="1.2"/></g>'
          + '<path d="M10 34 L20 18 L31 22 L40 8 L52 20 L64 26 L68 40 L56 56 L28 60 L12 50Z" fill="none" stroke="#F4F1E6" stroke-width="1.8" stroke-linejoin="round"/>'
          + '<path d="M2 34 Q14 31 26 34 T50 34 T74 34" fill="none" stroke="#F4F1E6" stroke-width="1.6"/></g></svg>';
      },
      accepts(x, y) { if (!geo) return false; const dx = (x - geo.cx) / (geo.R * 1.25), dy = (y - geo.cy + 0.3 * geo.R) / (geo.R * 1.5); return dx * dx + dy * dy < 1; },
      dropPoint() { return geo.rot([geo.cx - 0.15 * geo.R, geo.domeTop + 0.05 * geo.R]); },
      junPoint() { return [W - 30, geo.wl - 30]; },
      absorb(memo) {
        st.layer[memo.id] = 0;
        gsap.timeline().to(st, { sink: 16, duration: 0.22, ease: 'power2.in' }).to(st, { sink: 0, duration: 1.6, ease: 'elastic.out(1,0.32)' });
        gsap.to(st.layer, { [memo.id]: 1, duration: 1.4, ease: 'power2.out', delay: 0.15 });
      },
      onEmerge(name) { st.grow[name] = 0; gsap.to(st.grow, { [name]: 1, duration: 2.2, ease: 'elastic.out(1,0.45)' }); },
      intro() {
        const list = store.memos.slice(), names = emerged().map((s) => s.name);
        list.forEach((m) => { st.layer[m.id] = 0; }); names.forEach((n) => { st.grow[n] = 0; });
        list.forEach((m, i) => gsap.to(st.layer, { [m.id]: 1, duration: 0.7, delay: 0.15 + i * 0.12, ease: 'power2.out' }));
        names.forEach((n, i) => gsap.to(st.grow, { [n]: 1, duration: 2, delay: 0.4 + list.length * 0.12 + i * 0.25, ease: 'elastic.out(1,0.45)' }));
        st.sink = 30; gsap.to(st, { sink: 0, duration: 2.4, ease: 'elastic.out(1,0.35)' });
      },
      focus(name) { st.focus = name; },
      tags() { return emerged().map((s) => { const p = peakOf(s.name); return p ? { name: s.name, x: p[0], y: p[1], anchor: 'row', show: (st.grow[s.name] == null ? 1 : st.grow[s.name]) > 0.5 } : null; }).filter(Boolean); },
      splashAt() { return [geo.cx, geo.wl]; },
      drag: {
        start(x) { st.dragX = x; gsap.killTweensOf(st, 'angle'); },
        move(x) { if (st.dragX == null) return; st.angle = Math.max(-0.7, Math.min(0.7, st.angle + (x - st.dragX) * 0.004)); st.dragX = x; },
        end() { st.dragX = null; gsap.to(st, { angle: 0, duration: 2.4, ease: 'elastic.out(1,0.28)' }); }
      }
    };
  })();

  /* ======================================================================
     ATLAS: Muskie's ink globe, now a shared world. Each memo is a dot placed by its theme;
     threads tie your dot to Jun's on the same theme, with pulses running along them.
     A theme both of you return to becomes an island.
     ====================================================================== */
  scenes.atlas = (function () {
    let W = 0, H = 0, R = 0;
    const st = { yaw: 0.6, pitch: -0.3, vyaw: 0, drag: null, focus: null, grow: {}, pop: {}, hidden: {}, lift: 0 };
    const CY = () => H * (0.46 - 0.17 * st.lift);
    const HOMES = { Water: [10, 20], Cooking: [-22, 115], Home: [32, -55], Birds: [50, 70], Work: [-38, -140] };
    const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const ll = (lat, lon) => { const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180; return [Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)]; };
    function home(name) { if (HOMES[name]) return ll(HOMES[name][0], HOMES[name][1]); const h = hash(name); return ll((h % 120) - 60, ((h >> 8) % 360) - 180); }
    function memoPoint(m) {
      const base = home(m.themes[0] || '~drift'), h = hash('m' + m.id);
      return norm([base[0] + ((h % 100) / 100 - 0.5) * 0.36, base[1] + (((h >> 7) % 100) / 100 - 0.5) * 0.36, base[2] + (((h >> 14) % 100) / 100 - 0.5) * 0.36]);
    }
    function project(p) {
      const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      const x = p[0] * cy + p[2] * sy, z0 = -p[0] * sy + p[2] * cy;
      const y = p[1] * cp - z0 * sp, z = p[1] * sp + z0 * cp;
      const k = R / (1 - z * 0.16);
      return [W / 2 + x * k, CY() - y * k, z];
    }
    const rings = [];
    (function () {
      const ring = (fn) => { const r = []; for (let i = 0; i <= 72; i++) r.push(fn((i / 72) * Math.PI * 2)); rings.push(r); };
      [-60, -30, 0, 30, 60].forEach((lat) => { const y = Math.sin((lat * Math.PI) / 180), r = Math.cos((lat * Math.PI) / 180); ring((t) => [Math.cos(t) * r, y, Math.sin(t) * r]); });
      for (let m = 0; m < 6; m++) { const a = (m * Math.PI) / 6; ring((t) => [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]); }
    })();
    function stroke3(ctx, list, front, back, width, tick, salt, color) {
      let prev = project(list[0]);
      for (let i = 1; i < list.length; i++) {
        const cur = project(list[i]), z = (prev[2] + cur[2]) / 2;
        const a = z > 0 ? front * (0.35 + 0.65 * z) : back;
        inkLine(ctx, [prev, cur], { tick, amt: 0.9, width: z > 0 ? width : width * 0.7, color: (color || INK)(a.toFixed(3)), salt: salt + i });
        prev = cur;
      }
    }
    function slerp(a, b, t) { const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), om = Math.acos(d); if (om < 1e-4) return a; const s = Math.sin(om); const k1 = Math.sin((1 - t) * om) / s, k2 = Math.sin(t * om) / s; return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2]; }
    function threadsFor() {
      const out = [];
      themeStats().forEach((s) => {
        if (s.name[0] === '~') return;
        const ys = s.memos.filter((m) => m.who === 'you'), js = s.memos.filter((m) => m.who === 'jun');
        ys.slice(-2).forEach((a, i) => { const b = js[js.length - 1 - (i % Math.max(1, js.length))]; if (b && !st.hidden[a.id] && !st.hidden[b.id]) out.push({ a, b, theme: s.name }); });
      });
      return out;
    }
    function draw(ctx, t, tick) {
      if (!st.drag) { st.yaw += 0.00012 * 16 + st.vyaw; st.vyaw *= 0.95; }
      const cx = W / 2, cyy = CY();
      const g = ctx.createRadialGradient(cx - R * 0.2, cyy - R * 0.25, R * 0.1, cx, cyy, R * 1.08);
      g.addColorStop(0, 'rgba(169,195,220,.16)'); g.addColorStop(1, 'rgba(169,195,220,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cyy, R * 1.08, 0, 7); ctx.fill();
      rings.forEach((r, i) => stroke3(ctx, r, 0.14, 0.04, 0.8, tick, i * 100));
      inkLine(ctx, Array.from({ length: 73 }, (_, i) => [cx + Math.cos(i / 72 * 6.283) * R * 1.0, cyy + Math.sin(i / 72 * 6.283) * R * 1.0]), { tick, amt: 1.4, width: 1.6, color: INK(0.8), salt: 2 });
      // islands
      emerged().forEach((s, k) => {
        const g = st.grow[s.name] == null ? 1 : st.grow[s.name]; if (g <= 0.01) return;
        const c = home(s.name), on = st.focus === s.name;
        const e1 = norm([c[1], -c[0], 0]); const e2 = [c[1] * e1[2] - c[2] * e1[1], c[2] * e1[0] - c[0] * e1[2], c[0] * e1[1] - c[1] * e1[0]];
        const rad = (0.22 + 0.025 * Math.min(8, s.count)) * g, pts = [];
        for (let i = 0; i <= 40; i++) { const a = (i / 40) * 6.283, w = 1 + 0.18 * Math.sin(a * 3 + k) + 0.1 * Math.sin(a * 5 + 2 * k); pts.push(norm([c[0] + (e1[0] * Math.cos(a) + e2[0] * Math.sin(a)) * rad * w, c[1] + (e1[1] * Math.cos(a) + e2[1] * Math.sin(a)) * rad * w, c[2] + (e1[2] * Math.cos(a) + e2[2] * Math.sin(a)) * rad * w])); }
        const pc = project(c);
        if (pc[2] > 0) { ctx.beginPath(); pts.forEach((p, i) => { const q = project(p); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.fillStyle = on ? SUN(0.22) : INK(0.08); ctx.fill(); }
        stroke3(ctx, pts, on ? 1 : 0.85, 0.06, on ? 2.2 : 1.6, tick, 900 + k * 50, on ? SUN : INK);
      });
      // threads and pulses
      threadsFor().forEach((th, i) => {
        const A = memoPoint(th.a), B = memoPoint(th.b), seg = 20, path = [];
        const ang = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))), lift = 0.04 + 0.2 * (ang / Math.PI);
        for (let s = 0; s <= seg; s++) { const p = slerp(A, B, s / seg), h = 1 + lift * Math.sin(Math.PI * s / seg); path.push([p[0] * h, p[1] * h, p[2] * h]); }
        const dim = st.focus && st.focus !== th.theme;
        stroke3(ctx, path, dim ? 0.2 : 0.8, 0.08, 1.15, tick, 2000 + i * 40);
        const f = ((t * 0.00012 + i * 0.37) % 1) * seg, j = Math.min(seg - 1, Math.floor(f)), u = f - j, a = project(path[j]), b = project(path[j + 1]);
        const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u;
        if (!dim) { ctx.fillStyle = 'rgba(' + C.sealRGB + ',' + (z > 0 ? 0.95 : 0.2) + ')'; ctx.beginPath(); ctx.arc(x, y, z > 0 ? 2.6 : 1.4, 0, 7); ctx.fill(); }
      });
      // dots
      store.memos.forEach((m) => {
        if (st.hidden[m.id]) return;
        const base = memoPoint(m), p = project(base), pop = st.pop[m.id] == null ? 1 : st.pop[m.id];
        m.words.forEach((w, wi) => {
          const h = hash('w' + m.id + ':' + wi), sp = 0.035 + 0.05 * ((h % 100) / 100), a = ((h >> 8) % 628) / 100;
          const e1 = norm([base[1], -base[0], 0.0001]), e2 = [base[1] * e1[2] - base[2] * e1[1], base[2] * e1[0] - base[0] * e1[2], base[0] * e1[1] - base[1] * e1[0]];
          const q = project(norm([base[0] + (e1[0] * Math.cos(a) + e2[0] * Math.sin(a)) * sp * pop, base[1] + (e1[1] * Math.cos(a) + e2[1] * Math.sin(a)) * sp * pop, base[2] + (e1[2] * Math.cos(a) + e2[2] * Math.sin(a)) * sp * pop]));
          if (q[2] > 0) { const th = window.Ice.themeWord(w); ctx.fillStyle = colorOf(m.who, (st.focus && !m.themes.includes(st.focus)) ? 0.15 : th ? 0.9 : 0.4); ctx.fillRect(q[0] - (th ? 1.3 : 0.8), q[1] - (th ? 1.3 : 0.8), th ? 2.6 : 1.6, th ? 2.6 : 1.6); }
        });
        const dim = st.focus && !m.themes.includes(st.focus);
        if (p[2] > 0) {
          ctx.beginPath(); ctx.arc(p[0], p[1], (2.2 + 2.6 * p[2]) * pop, 0, 7); ctx.fillStyle = colorOf(m.who, dim ? 0.25 : 0.6 + 0.4 * p[2]); ctx.fill();
          if (pop > 1.01) { ctx.beginPath(); ctx.arc(p[0], p[1], 6 + 14 * (pop - 1), 0, 7); ctx.strokeStyle = colorOf(m.who, 0.9 * (2 - pop)); ctx.lineWidth = 1.4; ctx.stroke(); }
        } else { ctx.fillStyle = colorOf(m.who, 0.18); ctx.fillRect(p[0], p[1], 1.4, 1.4); }
      });
    }
    return {
      name: 'atlas',
      resize(w, h) { W = w; H = h; R = Math.min(W * 0.4, H * 0.36); },
      draw,
      chunkHome() { return [W * 0.13, H - 48]; },
      chunkArt() { return '<svg viewBox="0 0 76 64" aria-hidden="true"><g filter="url(#wob)"><circle cx="38" cy="32" r="9" fill="#F4F1E6"/><circle cx="38" cy="32" r="17" fill="none" stroke="#F4F1E6" stroke-width="1.5" stroke-dasharray="2 5" stroke-linecap="round"/><path d="M38 6v8M38 50v8M12 32h8M56 32h8" stroke="#F4F1E6" stroke-width="1.6" stroke-linecap="round"/></g></svg>'; },
      accepts(x, y) { return Math.hypot(x - W / 2, y - CY()) < R * 1.05; },
      dropPoint(memo) { const p = project(memoPoint(memo)); return p[2] > 0 ? [p[0], p[1]] : [W / 2, H * 0.46 - R * 0.6]; },
      junPoint() { return [W - 24, 24]; },
      absorb(memo, x, y, fx) {
        st.hidden[memo.id] = true;
        const p = project(memoPoint(memo));
        const to = p[2] > 0 ? [p[0], p[1]] : [W / 2, H * 0.46 - R];
        fx.flight(x, y, to[0], to[1], colorOf(memo.who, 1), () => { st.hidden[memo.id] = false; st.pop[memo.id] = 2; gsap.to(st.pop, { [memo.id]: 1, duration: 1.2, ease: 'elastic.out(1,0.4)' }); });
      },
      onEmerge(name) { st.grow[name] = 0; gsap.to(st.grow, { [name]: 1, duration: 1.8, ease: 'elastic.out(1,0.5)' }); this.face(name); },
      face(name) {
        const c = home(name), yaw = Math.atan2(-c[0], c[2]), r = Math.hypot(c[0], c[2]), pitch = Math.atan2(c[1], r);
        let target = yaw; while (target - st.yaw > Math.PI) target -= 2 * Math.PI; while (st.yaw - target > Math.PI) target += 2 * Math.PI;
        st.vyaw = 0; gsap.to(st, { yaw: target, pitch: Math.max(-1.1, Math.min(1.1, pitch)), duration: 1.4, ease: 'power3.inOut' });
      },
      focus(name) { st.focus = name; gsap.to(st, { lift: name ? 1 : 0, duration: 0.8, ease: 'power3.inOut' }); if (name) this.face(name); },
      intro() { store.memos.forEach((m, i) => { st.pop[m.id] = 0; gsap.to(st.pop, { [m.id]: 1, duration: 0.9, delay: 0.2 + i * 0.09, ease: 'back.out(3)' }); }); emerged().forEach((s, i) => { st.grow[s.name] = 0; gsap.to(st.grow, { [s.name]: 1, duration: 1.6, delay: 0.9 + i * 0.2, ease: 'elastic.out(1,0.5)' }); }); st.vyaw = 0.06; },
      tags() {
        return emerged().map((s) => { const p = project(home(s.name)); return { name: s.name, x: p[0], y: p[1], anchor: 'row', lead: p[2] > 0.15, show: st.grow[s.name] == null || st.grow[s.name] > 0.5 }; });
      },
      splashAt() { return [W / 2, H * 0.46]; },
      drag: {
        start(x, y) { st.drag = [x, y]; st.vyaw = 0; gsap.killTweensOf(st); },
        move(x, y) { if (!st.drag) return; const dx = x - st.drag[0], dy = y - st.drag[1]; st.yaw += dx * 0.006; st.pitch = Math.max(-1.1, Math.min(1.1, st.pitch - dy * 0.006)); st.vyaw = dx * 0.0004 * 16; st.drag = [x, y]; },
        end() { st.drag = null; }
      }
    };
  })();

  /* ======================================================================
     BRAID: two voices as two strands, newest at the top. Every memo is a bead on its speaker's
     strand; the strands cross between memos. Where a theme emerges, the strands tie a knot.
     ====================================================================== */
  scenes.braid = (function () {
    let W = 0, H = 0;
    const GAP = 64, TOP = 46;
    const st = { scroll: 0, v: 0, drag: null, focus: null, intro: {}, knot: {} };
    function rows() { return store.memos.slice().reverse(); }
    function emergedAt() {
      // which memo first made each theme emerge
      const at = {}, counts = {};
      store.memos.forEach((m) => m.themes.forEach((t) => {
        const c = counts[t] || (counts[t] = { n: 0, you: 0, jun: 0 }); c.n++; c[m.who]++;
        if (!at[t] && c.n >= 3 && c.you && c.jun) at[t] = m.id;
      }));
      return at;
    }
    const A = () => Math.min(W * 0.17, 74);
    function xs(y, who, t) {
      const ph = Math.PI * (y - TOP - st.scroll) / GAP, s = who === 'you' ? -1 : 1, sway = Math.sin(t / 1400 + y * 0.012) * 3;
      return W * 0.5 + s * A() * Math.cos(ph) * -1 + sway;
    }
    function draw(ctx, t, tick) {
      if (!st.drag && Math.abs(st.v) > 0.05) { st.scroll += st.v; st.v *= 0.93; clamp(); }
      const R = rows(), cx = W * 0.5;
      const yMax = TOP + st.scroll + (R.length - 1) * GAP + GAP;
      ['you', 'jun'].forEach((who) => {
        const pts = [];
        for (let y = -20; y <= Math.min(H + 20, yMax); y += 6) pts.push([xs(y, who, t), y]);
        inkLine(ctx, pts, { tick, amt: 1.3, width: 2.6, color: colorOf(who, st.focus ? 0.45 : 0.95), salt: who === 'you' ? 5 : 6 });
      });
      const at = emergedAt(), names = emerged().map((s) => s.name);
      R.forEach((m, r) => {
        const y = TOP + st.scroll + r * GAP; if (y < -30 || y > H + 30) return;
        const intro = st.intro[m.id] == null ? 1 : st.intro[m.id];
        const x = xs(y, m.who, t), side = x < cx ? -1 : 1, dim = st.focus && !m.themes.includes(st.focus);
        ctx.globalAlpha = intro;
        ctx.beginPath(); ctx.arc(x, y, 5.5 * (0.6 + 0.4 * intro), 0, 7); ctx.fillStyle = colorOf(m.who, dim ? 0.3 : 1); ctx.fill();
        ctx.font = 'italic 400 14px Fraunces, Georgia, serif'; ctx.textAlign = side < 0 ? 'right' : 'left'; ctx.textBaseline = 'middle';
        ctx.fillStyle = colorOf(m.who, dim ? 0.3 : 0.92);
        const room = side < 0 ? x - 14 - 10 : W - (x + 14) - 10;
        let n = Math.min(5, m.words.length), words = '';
        while (n > 0) { words = m.words.slice(0, n).map((w) => w.raw).join(' ') + (n < m.words.length ? '…' : ''); if (ctx.measureText(words).width <= room) break; n--; }
        if (n > 0) ctx.fillText(words, x + side * 14, y);
        ctx.globalAlpha = 1;
        // knot above this row if a theme emerged here
        names.forEach((n, k) => {
          if (at[n] !== m.id) return;
          const ky = y - GAP / 2, kx = cx + Math.sin(t / 1400 + ky * 0.012) * 3, g = st.knot[n] == null ? 1 : st.knot[n];
          if (g <= 0) return;
          const on = st.focus === n, col = on ? SUN(1) : INK(0.95);
          const loop = []; for (let i = 0; i <= 30; i++) { const a = (i / 30) * 6.283 * 1.15 - 1.2; loop.push([kx + Math.cos(a) * 11 * g, ky + Math.sin(a) * 9 * g - 2]); }
          inkLine(ctx, loop, { tick, amt: 1.2, width: on ? 3 : 2.4, color: col, salt: 700 + k });
          inkLine(ctx, [[kx - 13 * g, ky + 6 * g], [kx + 13 * g, ky - 4 * g]], { tick, amt: 1, width: on ? 3 : 2.4, color: col, salt: 760 + k });
        });
      });
    }
    function clamp() { const R = rows(), min = Math.min(0, H - 80 - TOP - (R.length - 1) * GAP); st.scroll = Math.max(min, Math.min(0, st.scroll)); }
    return {
      name: 'braid',
      resize(w, h) { W = w; H = h; clamp(); },
      draw,
      chunkHome() { return [W * 0.13, 30]; },
      chunkArt() { return '<svg viewBox="0 0 76 64" aria-hidden="true"><g filter="url(#wob)"><path d="M10 54 C 24 40, 18 22, 38 18 S 56 30, 62 14" fill="none" stroke="#F4F1E6" stroke-width="2.6" stroke-linecap="round"/><circle cx="62" cy="14" r="6" fill="#F4F1E6"/></g></svg>'; },
      accepts(x, y) { return y < TOP + st.scroll + GAP * 1.6 && Math.abs(x - W / 2) < A() + 90; },
      dropPoint() { return [W / 2, TOP]; },
      junPoint() { return [W - 24, 10]; },
      absorb(memo) {
        st.intro[memo.id] = 0; gsap.killTweensOf(st, 'scroll');
        st.scroll = Math.min(st.scroll, 0) - GAP; gsap.to(st, { scroll: 0, duration: 1.1, ease: 'power3.out' });
        gsap.to(st.intro, { [memo.id]: 1, duration: 0.9, delay: 0.3, ease: 'back.out(2)' });
      },
      onEmerge(name) { st.knot[name] = 0; gsap.to(st.knot, { [name]: 1, duration: 1.4, delay: 0.6, ease: 'elastic.out(1,0.4)' }); },
      intro() { rows().forEach((m, r) => { st.intro[m.id] = 0; gsap.to(st.intro, { [m.id]: 1, duration: 0.6, delay: 0.1 + r * 0.08, ease: 'back.out(2)' }); }); emerged().forEach((s, i) => { st.knot[s.name] = 0; gsap.to(st.knot, { [s.name]: 1, duration: 1.2, delay: 0.8 + i * 0.2, ease: 'elastic.out(1,0.4)' }); }); st.scroll = -40; gsap.to(st, { scroll: 0, duration: 1.2, ease: 'power3.out' }); },
      focus(name) {
        st.focus = name; if (!name) return;
        const at = emergedAt()[name], r = rows().findIndex((m) => m.id === at);
        if (r >= 0) { const target = Math.max(Math.min(0, H - 80 - TOP - (rows().length - 1) * GAP), Math.min(0, H * 0.3 - (TOP + r * GAP))); gsap.to(st, { scroll: target, duration: 1, ease: 'power3.inOut' }); }
      },
      tags() {
        const at = emergedAt();
        return emerged().map((s) => { const r = rows().findIndex((m) => m.id === at[s.name]); if (r < 0) return null; const y = TOP + st.scroll + r * GAP - GAP / 2; return { name: s.name, x: W / 2 + 24, y, anchor: 'left', show: y > 10 && y < H - 10 && (st.knot[s.name] == null || st.knot[s.name] > 0.5) }; }).filter(Boolean);
      },
      splashAt() { return [W / 2, TOP]; },
      drag: {
        start(x, y) { st.drag = y; st.v = 0; gsap.killTweensOf(st, 'scroll'); },
        move(x, y) { if (st.drag == null) return; st.v = y - st.drag; st.scroll += st.v; st.drag = y; clamp(); },
        end() { st.drag = null; }
      }
    };
  })();

  /* ======================================================================
     MURMUR: every word spoken becomes a bird. Words on a shared theme flock together, and from
     time to time a flock gathers into the word itself, then lets go.
     ====================================================================== */
  scenes.murmur = (function () {
    let W = 0, H = 0, birds = [], made = new Set();
    const st = { focus: null, form: 0, formName: null, cycle: 0 };
    let targets = [], targetFor = null;
    function horizon() { return H * 0.8; }
    function spawnFor(m, x, y, burst) {
      if (made.has(m.id)) return; made.add(m.id);
      m.words.forEach((w, i) => {
        const theme = m.themes.find((t) => window.Ice.themeWord(w, t)) || null;
        const a = Math.random() * 6.283, sp = burst ? 2 + Math.random() * 3 : 1;
        birds.push({ x: x != null ? x : Math.random() * W, y: y != null ? y : Math.random() * horizon() * 0.8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, who: m.who, theme, mid: m.id, h: a, tx: 0, ty: 0, k: 0 });
      });
      while (birds.length > 280) birds.shift();
    }
    function sync() { store.memos.forEach((m) => spawnFor(m)); }
    function attractor(name, t) {
      const names = emerged().map((s) => s.name), k = Math.max(0, names.indexOf(name)), m = Math.max(1, names.length);
      return [W * (0.18 + 0.64 * ((k + 0.5) / m)), horizon() * 0.42 + Math.sin(t / 2600 + k * 1.7) * horizon() * 0.16];
    }
    function buildTargets(name) {
      const s = emerged().find((x) => x.name === name); if (!s) { targets = []; return; }
      const label = s.label, off = document.createElement('canvas'), fs = Math.min(110, (W * 0.86) / (label.length * 0.58));
      off.width = W; off.height = Math.ceil(fs * 1.5); const o = off.getContext('2d');
      o.fillStyle = '#000'; o.font = '600 ' + fs + 'px Fraunces, Georgia, serif'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(label, W / 2, off.height / 2);
      const data = o.getImageData(0, 0, off.width, off.height).data, pts = [];
      const step = Math.max(3, Math.round(fs / 16));
      for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) if (data[(y * off.width + x) * 4 + 3] > 128) pts.push([x, y + horizon() * 0.42 - off.height / 2]);
      const want = Math.min(birds.length, 170);
      targets = []; for (let i = 0; i < want; i++) targets.push(pts[Math.floor((i / want) * pts.length)]);
      // the theme's own birds first, then the nearest others
      const c = [W / 2, horizon() * 0.42];
      const order = birds.slice().sort((a, b) => (b.theme === name) - (a.theme === name) || Math.hypot(a.x - c[0], a.y - c[1]) - Math.hypot(b.x - c[0], b.y - c[1]));
      birds.forEach((b) => { b.k = -1; });
      order.slice(0, targets.length).forEach((b, i) => { b.k = i; b.tx = targets[i][0]; b.ty = targets[i][1]; });
      targetFor = name;
    }
    function startForm(name, hold) {
      buildTargets(name); st.formName = name;
      gsap.killTweensOf(st, 'form');
      const tl = gsap.timeline().to(st, { form: 1, duration: 1.6, ease: 'power2.inOut' });
      if (!hold) tl.to(st, { form: 0, duration: 1.4, delay: 2.4, ease: 'power2.inOut' });
    }
    function step(t) {
      const hz = horizon(), names = new Set(emerged().map((s) => s.name));
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        let ax = 0, ay = 0, cx = 0, cy = 0, vx = 0, vy = 0, n = 0;
        for (let j = 0; j < birds.length; j++) {
          if (i === j) continue; const o = birds[j], dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < 2500) { n++; cx += o.x; cy += o.y; vx += o.vx; vy += o.vy; if (d2 < 196) { ax -= dx / (d2 + 1) * 6; ay -= dy / (d2 + 1) * 6; } }
        }
        if (n) { ax += (cx / n - b.x) * 0.002 + (vx / n - b.vx) * 0.04; ay += (cy / n - b.y) * 0.002 + (vy / n - b.vy) * 0.04; }
        if (b.theme && names.has(b.theme)) { const p = attractor(b.theme, t); ax += (p[0] - b.x) * 0.0016; ay += (p[1] - b.y) * 0.0016; }
        if (b.x < 30) ax += 0.12; if (b.x > W - 30) ax -= 0.12; if (b.y < 30) ay += 0.12; if (b.y > hz - 40) ay -= 0.18;
        b.vx += ax; b.vy += ay; const sp = Math.hypot(b.vx, b.vy), max = 2.6; if (sp > max) { b.vx *= max / sp; b.vy *= max / sp; } if (sp < 0.8) { b.vx *= 1.2; b.vy *= 1.2; }
        let nx = b.x + b.vx, ny = b.y + b.vy;
        if (st.form > 0 && b.k >= 0) { nx += (b.tx - nx) * st.form; ny += (b.ty - ny) * st.form; }
        b.x = nx; b.y = ny;
        const want = Math.atan2(b.vy, b.vx); b.h += Math.atan2(Math.sin(want - b.h), Math.cos(want - b.h)) * 0.2;
      }
    }
    function draw(ctx, t, tick) {
      sync();
      step(t);
      const hz = horizon();
      ctx.fillStyle = 'rgba(20,53,99,.6)'; ctx.fillRect(0, hz, W, H - hz);
      hatch(ctx, W, hz + 12, H, 10, tick, INK(0.12), 9);
      // far shore: a low drawn berg on the horizon, the brand's anchor
      inkLine(ctx, [[W * 0.62, hz], [W * 0.68, hz - 22], [W * 0.72, hz - 14], [W * 0.76, hz - 34], [W * 0.82, hz - 12], [W * 0.88, hz]], { tick, amt: 1.2, width: 1.6, color: INK(0.8), salt: 33 });
      waterline(ctx, W, hz, tick, t, { amp: 1.6 });
      if (!st.focus) { st.cycle += 1; const names = emerged().map((s) => s.name); if (names.length && st.cycle > 0 && st.cycle % 560 === 120) startForm(names[Math.floor(st.cycle / 560) % names.length], false); }
      birds.forEach((b) => {
        const dim = st.focus && b.theme !== st.focus && !(st.form > 0.5 && b.k >= 0);
        const s = b.theme ? 5.2 : 4, c = Math.cos(b.h), sn = Math.sin(b.h);
        const flap = Math.sin(t / 120 + b.mid * 3 + b.x * 0.05) * 1.6;
        const L = [b.x - c * s + sn * (s + flap), b.y - sn * s - c * (s + flap)], Rr = [b.x - c * s - sn * (s + flap), b.y - sn * s + c * (s + flap)];
        ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(b.x, b.y); ctx.lineTo(Rr[0], Rr[1]);
        ctx.strokeStyle = colorOf(b.who, dim ? 0.25 : b.theme ? 1 : 0.75); ctx.lineWidth = b.theme ? 1.8 : 1.3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      });
    }
    return {
      name: 'murmur',
      resize(w, h) { const fresh = !W; W = w; H = h; if (fresh) sync(); },
      draw,
      chunkHome() { return [W * 0.13, horizon() - 28]; },
      chunkArt() { return '<svg viewBox="0 0 76 64" aria-hidden="true"><g filter="url(#wob)" fill="none" stroke="#F4F1E6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 30l6 4 6-4M30 22l6 4 6-4M44 34l6 4 6-4M26 44l6 4 6-4M48 16l5 3 5-3"/></g></svg>'; },
      accepts(x, y) { const h = this.chunkHome(); return y < horizon() - 10 && Math.hypot(x - h[0], y - h[1]) > 70; },
      dropPoint() { return [W * 0.55, horizon() * 0.45]; },
      junPoint() { return [W - 30, 30]; },
      absorb(memo, x, y) { spawnFor(memo, x, y, true); },
      intro() { birds.forEach((b) => { b.x = W * (0.2 + Math.random() * 0.6); b.y = horizon() - 4; b.vx = (Math.random() - 0.5) * 2; b.vy = -2 - Math.random() * 2; }); st.cycle = 0; },
      onEmerge(name) { st.cycle = -700; setTimeout(() => startForm(name, false), 900); },
      focus(name) { st.focus = name; if (name) startForm(name, true); else gsap.to(st, { form: 0, duration: 1.2, ease: 'power2.inOut' }); },
      tags(t) { return emerged().map((s) => { const p = attractor(s.name, t || performance.now()); return { name: s.name, x: p[0], y: p[1], anchor: 'row', lead: !(st.form > 0.4), show: true }; }); },
      splashAt() { return [W / 2, horizon()]; },
      drag: { start() {}, move() {}, end() {} }
    };
  })();

  window.Scenes = scenes;
})();
