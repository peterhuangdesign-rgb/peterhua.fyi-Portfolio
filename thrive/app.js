/* Thrive · customer insights for the team.
   Transcripts and the analysis live encrypted in the repo (thrive/data). The passphrase never
   leaves the browser; a non-extractable key may be kept in IndexedDB on this device.
   Analysis is written by Claude in chat and published with thrive/tools/vault.py. */
"use strict";
const CFG = Object.assign({ owner: "peterhuangdesign-rgb", repo: "peterhua.fyi-portfolio", branch: "main", base: "thrive/data" }, window.THRIVE_CONFIG || {});
const API = `https://api.github.com/repos/${CFG.owner}/${CFG.repo}`;
const RAW = (sha, p) => `https://raw.githubusercontent.com/${CFG.owner}/${CFG.repo}/${sha}/${p}`;
const DOCX_LIB = { src: "https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js", sri: "sha384-/cXAMbzovUIKbBERjPmR3SnPTh8siWr5lsvFYj1Uq4XP0yaJUZJmsh0YXyGv5P0y" };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (sel, el = document) => el.querySelector(sel);
const fmtN = (n) => Number(n || 0).toLocaleString("en-US");
const pct = (v, d = 0) => (v * 100).toFixed(d) + "%";
const st = (x, d = 2) => { if (x == null || !isFinite(x)) return "–"; const s = x.toFixed(d); return Math.abs(x) < 1 ? s.replace(/^(-?)0\./, "$1.") : s; };
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d) => { if (!d) return ""; const t = new Date(String(d).length === 10 ? d + "T12:00:00" : d); return isNaN(t) ? String(d) : t.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };
const ago = (ms) => { if (!ms) return ""; const m = Math.round((Date.now() - ms) / 60000); if (m < 1) return "just now"; if (m < 60) return m + " min ago"; const h = Math.round(m / 60); if (h < 24) return h + " h ago"; return fmtDate(new Date(ms).toISOString()); };
const words = (t) => (String(t).trim().match(/\S+/g) || []).length;
const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${crypto.getRandomValues(new Uint8Array(3)).reduce((s, b) => s + b.toString(16).padStart(2, "0"), "")}`; };

/* ---------- seeded hand-drawn marks: the same key always draws the same wobble ---------- */
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function edge(cls, horiz, seed) {
  const r = rng(seed), u = (a) => (r() * 2 - 1) * a, j = (a = 1.3) => 3 + u(a);
  const pts = [[0, j(0.8)], [22 + u(5), j()], [50 + u(6), j()], [78 + u(5), j()], [100, j(0.8)]];
  let d = "";
  pts.forEach(([x, y], i) => {
    const p = horiz ? [x, y] : [y, x];
    if (!i) d = `M${p[0].toFixed(1)},${p[1].toFixed(1)}`;
    else { const mx = (pts[i - 1][0] + x) / 2, my = j(1.6), c = horiz ? [mx, my] : [my, mx]; d += ` Q${c[0].toFixed(1)},${c[1].toFixed(1)} ${p[0].toFixed(1)},${p[1].toFixed(1)}`; }
  });
  return `<svg class="${cls}" viewBox="${horiz ? "0 0 100 6" : "0 0 6 100"}" preserveAspectRatio="none" aria-hidden="true"><path class="hd" style="stroke-width:1.6" d="${d}"></path></svg>`;
}
const ink = (key, cls = "") => { const s = hash(key); return `<i class="ink ${cls}" aria-hidden="true">${edge("et", 1, s)}${edge("er", 0, s + 1)}${edge("eb", 1, s + 2)}${edge("el", 0, s + 3)}</i>`; };
const rule = (key, soft = true) => edge(soft ? "rule rule-soft" : "rule", 1, hash("r" + key) * 13);
function scribble(key) {
  const r = rng(hash(key)), u = (a) => (r() * 2 - 1) * a, pts = [[2, 4 + u(1)]];
  for (const x of [26, 50, 74, 98]) pts.push([x, 4 + u(1.6)]);
  let d = `M${pts[0][0]},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) d += ` Q${((pts[i - 1][0] + pts[i][0]) / 2).toFixed(0)},${(pts[i - 1][1] + u(2)).toFixed(1)} ${pts[i][0]},${pts[i][1].toFixed(1)}`;
  return `<svg class="scribble" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path class="hd" d="${d}"></path></svg>`;
}
const svg = (cls, vb, body, label) => `<svg class="${cls}" viewBox="${vb}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${body}</svg>`;
const IC = {
  menu: '<path class="hd" d="M3,5.5 L17,5.2 M3,10 L17,10.3 M3,14.6 L17,14.4"></path>',
  x: '<path class="hd" d="M4.5,4.5 L15.5,15.5 M15.5,4.6 L4.6,15.4"></path>',
  moon: '<path class="hd" d="M15.5,12.2 C11.5,13 7.4,9.8 7.9,4.4 C4.6,5.6 3,9 4.1,12.4 C5.3,15.8 9,17.4 12.3,16.2 C13.8,15.6 15,14.2 15.5,12.2 Z"></path>',
  sun: '<circle class="hd" cx="10" cy="10" r="3.6"></circle><path class="hd" d="M10,2 L10,3.8 M10,16.2 L10,18 M2,10 L3.8,10 M16.2,10 L18,10 M4.4,4.4 L5.6,5.6 M14.4,14.4 L15.6,15.6 M4.4,15.6 L5.6,14.4 M14.4,5.6 L15.6,4.4"></path>',
  check: '<path class="hd" d="M3.6,10.6 L8,15 L16.6,4.8"></path>',
  lock: '<path class="hd" d="M5,9.2 L15,9 L15.2,17 L4.8,17.2 Z M7,9 C6.6,2.6 13.4,2.6 13,9"></path>',
};
const icon = (k, label) => svg("icon", "0 0 20 20", IC[k], label);
const QM = svg("qm", "0 0 22 18", '<path class="hd-fill" d="M1.5,11.2 C1.2,6 4,2.2 8.6,1 L9.4,2.9 C6.8,4 5.6,5.9 5.5,8 C8,7.8 9.9,9.6 9.8,12.2 C9.7,14.9 7.7,16.6 5.3,16.5 C2.9,16.4 1.6,14.3 1.5,11.2 Z M12.5,11.2 C12.2,6 15,2.2 19.6,1 L20.4,2.9 C17.8,4 16.6,5.9 16.5,8 C19,7.8 20.9,9.6 20.8,12.2 C20.7,14.9 18.7,16.6 16.3,16.5 C13.9,16.4 12.6,14.3 12.5,11.2 Z"></path>');
const D_GLYPH = svg("", "0 0 20 20", '<path class="hd" style="stroke-dasharray:3 2.6" d="M10,1.8 C15,1.6 18.3,5.2 18.2,10 C18.1,15 14.6,18.4 9.8,18.2 C5,18 1.7,14.6 1.8,9.9 C1.9,5.2 5.2,2 10,1.8"></path><path class="hd" d="M7.4,6 L7.4,14 M7.4,6 C11.2,5.6 13.6,7.4 13.5,10 C13.4,12.8 11,14.4 7.4,14"></path>');
const DROP_ART = svg("art", "0 0 120 120", '<path class="hd" d="M34,22 L74,21 L92,40 L91,100 L33,101 Z M74,21 L75,40 L92,40"></path><path class="hd" d="M46,56 L78,55.4 M46,66 L79,66.4 M46,76 L68,75.6"></path><path class="hd" style="stroke-width:3" d="M61,2 L61.6,30 M52,21 L61.6,31 L71,20.6"></path>');
const lm = () => svg("lm", "0 0 16 16", '<circle class="ring dash" cx="8" cy="8" r="6.2"></circle>', "Evidence level: Exploratory");
const level = () => `<span class="level">${lm()}Exploratory</span>`;
const byClaude = (t) => `<span class="by">${D_GLYPH}${esc(t)}</span>`;

/* ---------- crypto: PBKDF2-SHA256 → AES-256-GCM, same format as vault.py ---------- */
const te = new TextEncoder(), td = new TextDecoder();
const b64 = (buf) => { let s = ""; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function deriveKey(pass, meta) {
  const base = await crypto.subtle.importKey("raw", te.encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: unb64(meta.salt), iterations: meta.iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function seal(key, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, te.encode(JSON.stringify(obj))); return { v: 1, iv: b64(iv), ct: b64(ct) }; }
async function unseal(key, box) { const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(box.iv) }, key, unb64(box.ct)); return JSON.parse(td.decode(pt)); }
const idb = (mode, fn) => new Promise((res, rej) => { const r = indexedDB.open("thrive", 1); r.onupgradeneeded = () => r.result.createObjectStore("k"); r.onerror = () => rej(r.error); r.onsuccess = () => { const tx = r.result.transaction("k", mode); const q = fn(tx.objectStore("k")); tx.oncomplete = () => res(q?.result); tx.onerror = () => rej(tx.error); }; });
const keyStore = { get: () => idb("readonly", (s) => s.get("key")).catch(() => null), set: (k) => idb("readwrite", (s) => s.put(k, "key")).catch(() => {}), clear: () => idb("readwrite", (s) => s.delete("key")).catch(() => {}) };

/* ---------- state ---------- */
const S = {
  key: null, meta: null, locked: true, gateErr: null, busy: null, loading: false, apiErr: null, sha: null,
  transcripts: {}, files: {}, analysis: null, route: "analysis", param: null, insp: null, more: 12,
  notice: null, navOpen: false, confirm: null, form: null, drops: [], dark: false,
  token: null,
};
try { S.dark = localStorage.getItem("thrive-theme") === "dark"; S.token = localStorage.getItem("thrive-gh-token"); } catch (e) {}

/* ---------- GitHub ---------- */
async function gh(path, opts = {}) {
  const headers = { Accept: "application/vnd.github+json", ...(S.token ? { Authorization: "Bearer " + S.token } : {}), ...(opts.body ? { "Content-Type": "application/json" } : {}) };
  const r = await fetch(API + path, { ...opts, headers, cache: "no-store" });
  if (!r.ok) { const e = new Error("github " + r.status); e.status = r.status; e.remaining = r.headers.get("x-ratelimit-remaining"); throw e; }
  return r.status === 204 ? null : r.json();
}
async function getJSON(url) { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) throw new Error(url + " " + r.status); return r.json(); }
async function pool(items, n, fn) { const out = []; let i = 0; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } })); return out; }
async function loadAll() {
  S.loading = true; S.apiErr = null; render();
  let sha = null, files = [];
  try {
    const br = await gh(`/branches/${encodeURIComponent(CFG.branch)}`); sha = br.commit.sha;
    const tree = await gh(`/git/trees/${sha}?recursive=1`);
    files = tree.tree.filter((x) => x.type === "blob" && x.path.startsWith(CFG.base + "/t/") && x.path.endsWith(".enc"));
  } catch (e) { S.apiErr = e.status === 403 || e.status === 429 ? "rate" : "net"; }
  S.sha = sha;
  try {
    const box = sha ? await getJSON(RAW(sha, CFG.base + "/analysis.enc")) : await getJSON("data/analysis.enc");
    S.analysis = await unseal(S.key, box);
  } catch (e) { S.analysis = S.analysis || null; }
  if (sha) {
    const got = await pool(files, 6, async (f) => {
      try { const t = await unseal(S.key, await getJSON(RAW(sha, f.path))); return { id: f.path.split("/").pop().slice(0, -4), t, sha: f.sha, path: f.path }; } catch (e) { return null; }
    });
    S.transcripts = {}; S.files = {};
    for (const g of got) if (g) { S.transcripts[g.id] = { ...g.t, id: g.id }; S.files[g.id] = { sha: g.sha, path: g.path }; }
  }
  S.loading = false; render();
}
async function writeTranscript(obj) {
  if (!S.token) throw { code: "token" };
  const id = obj.id, path = `${CFG.base}/t/${id}.enc`, box = await seal(S.key, obj);
  const res = await gh(`/contents/${path}`, { method: "PUT", body: JSON.stringify({ message: "Thrive: add transcript", content: b64(te.encode(JSON.stringify(box))), branch: CFG.branch }) });
  S.transcripts[id] = obj; S.files[id] = { sha: res.content.sha, path };
}
async function deleteTranscript(id) {
  const f = S.files[id]; if (!f || !S.token) throw { code: "token" };
  await gh(`/contents/${f.path}`, { method: "DELETE", body: JSON.stringify({ message: "Thrive: remove transcript", sha: f.sha, branch: CFG.branch }) });
  delete S.transcripts[id]; delete S.files[id];
}
function writeFail(e) {
  if (e?.code === "token") return note("err", "GitHub token needed");
  if (e?.status === 401) { S.token = null; try { localStorage.removeItem("thrive-gh-token"); } catch (x) {} return note("err", "Token rejected · add a new one"); }
  if (e?.status === 403 || e?.status === 404) return note("err", "Token can’t write to this repo");
  if (e?.status === 409 || e?.status === 422) return note("err", "Changed elsewhere · reload and retry");
  note("err", "Could not save · check connection");
}
function note(kind, text) { S.notice = { kind, text }; renderTop(); clearTimeout(note.t); note.t = setTimeout(() => { S.notice = null; renderTop(); }, 7000); }

/* ---------- analysis (local, deterministic from Claude's coding) ---------- */
const A = () => S.analysis || { codebook: [], interviews: {} };
const codebook = () => A().codebook || [];
const thName = (id) => codebook().find((t) => t.id === id)?.name || "Removed theme";
function interviews() {
  const out = [];
  for (const [id, iv] of Object.entries(A().interviews || {})) {
    const t = S.transcripts[id] || {};
    out.push({ id, title: t.title || iv.title || "Untitled", who: t.who ?? iv.who ?? "", date: t.date || iv.date || "", words: t.words || iv.words || 0, units: (iv.excerpts || []).map((x, i) => ({ id: "x" + i, t: x.t, th: x.th || [], s: x.s || 0 })), summary: iv.summary || "" });
  }
  return out;
}
function stats() {
  const coded = interviews(), n = coded.length, units = coded.flatMap((e) => e.units.map((u) => ({ ...u, e })));
  const has = (e, id) => e.units.some((u) => u.th.includes(id));
  const per = codebook().map((t) => {
    const ents = coded.filter((e) => has(e, t.id)), ex = units.filter((u) => u.th.includes(t.id));
    return { t, entries: ents, share: n ? ents.length / n : 0, excerpts: ex.length, neg: ex.filter((u) => u.s < 0).length, pos: ex.filter((u) => u.s > 0).length };
  }).sort((x, y) => y.share - x.share || y.excerpts - x.excerpts);
  const byDate = coded.slice().sort((x, y) => (x.date || "").localeCompare(y.date || ""));
  const K = n >= 6 ? Math.min(5, Math.floor(n / 2)) : 0, latest = byDate.slice(n - K), earlier = byDate.slice(0, n - K);
  const trend = K ? per.map((p) => ({ t: p.t, early: earlier.filter((e) => has(e, p.t.id)).length / earlier.length, late: latest.filter((e) => has(e, p.t.id)).length / latest.length })) : [];
  const co = per.map((p) => per.map((q) => coded.filter((e) => has(e, p.t.id) && has(e, q.t.id)).length));
  const waiting = Object.values(S.transcripts).filter((t) => !(A().interviews || {})[t.id]).sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  return { n, units, per, trend, K, co, waiting, coded };
}
function niceAxis(v) {
  v = Math.max(v, 0.04);
  for (const step of [0.05, 0.1, 0.2, 0.25, 0.5]) { const mx = Math.min(1, Math.ceil((v * 1.03) / step - 1e-9) * step); if (mx / step <= 5.0001) { const ticks = []; for (let t = 0; t <= mx + 1e-9; t += step) ticks.push(+t.toFixed(4)); return { mx, ticks }; } }
  return { mx: 1, ticks: [0, 0.25, 0.5, 0.75, 1] };
}

/* ---------- markdown (escaped first, then a small safe subset) ---------- */
function mdHtml(md, quotes = {}) {
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
    .replace(/\[(Q\d+)\]/g, (m, q) => quotes[q] ? `<button class="cite" type="button" data-act="quote" data-q="${q}" aria-label="Open quote ${q}">${q}</button>` : "");
  const out = []; let list = [];
  const flush = () => { if (list.length) { out.push(`<ul>${list.map((l) => `<li>${inline(l)}</li>`).join("")}</ul>`); list = []; } };
  for (const raw of String(md || "").split("\n")) {
    const l = raw.trim();
    if (/^[-*]\s+/.test(l)) { list.push(l.replace(/^[-*]\s+/, "")); continue; }
    flush(); if (!l) continue;
    out.push(/^#{1,4}\s/.test(l) ? `<h3>${inline(l.replace(/^#+\s/, ""))}</h3>` : `<p>${inline(l)}</p>`);
  }
  flush(); return out.join("");
}

/* ---------- charts: exact geometry; wobble only on frames ---------- */
const axisRow = (mx, ticks, cls = "", style = "") => `<div class="axis ${cls}" aria-hidden="true" style="${style}"><span></span><div class="axis-t">${ticks.map((t) => `<span style="left:${(t / mx) * 100}%">${pct(t)}</span>`).join("")}</div><span></span></div>`;
function hbars(rows, { mx, ticks, sel }) {
  return `<div class="bars" style="--lab:176px;--val:64px;--tick:${(ticks[1] / mx) * 100}%">${rows.map((r, i) =>
    `<button type="button" class="bar-r${sel === r.id ? " on" : ""}" data-act="theme" data-id="${esc(r.id)}" aria-pressed="${sel === r.id}" aria-label="${esc(r.label)}: ${pct(r.v)}, ${esc(r.sub)}"><span class="bar-l">${esc(r.label)}</span><span class="bar-t"><i class="bar-f" style="width:${(r.v / mx) * 100}%;animation-delay:${i * 30}ms"></i></span><span class="bar-v">${pct(r.v)}</span></button>`).join("")}</div>${axisRow(mx, ticks, "", "--lab:176px;--val:64px")}`;
}
function tableView(head, rows) {
  return `<details class="tv"><summary>Table</summary><div class="tbl-w"><table class="t"><thead><tr>${head.map((h, i) => `<th scope="col"${i ? "" : ' class="l"'}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row" class="l">${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div></details>`;
}
function trendChart(s) {
  const { mx, ticks } = niceAxis(Math.max(...s.trend.flatMap((t) => [t.early, t.late]))), P_ = (v) => (v / mx) * 100 + "%";
  const rows = s.trend.slice().sort((a, b) => (b.late - b.early) - (a.late - a.early)).map((t) => {
    const lo = Math.min(t.early, t.late), hi = Math.max(t.early, t.late), d = t.late - t.early;
    return `<button type="button" class="db-r" data-act="theme" data-id="${esc(t.t.id)}" aria-label="${esc(t.t.name)}: latest ${pct(t.late)}, earlier ${pct(t.early)}"><span class="bar-l">${esc(t.t.name)}</span><span class="db-t" style="background-size:${(ticks[1] / mx) * 100}% 100%">${Math.abs(d) > 0.005 ? `<i class="db-shift ${d > 0 ? "up" : "dn"}" style="left:${P_(lo)};width:${P_(hi - lo)}"></i>` : ""}<i class="db-e" style="left:${P_(t.early)}"></i><i class="db-c" style="left:${P_(t.late)}"></i></span><span class="db-d">${d > 0 ? "+" : d < 0 ? "−" : "±"}${Math.round(Math.abs(d) * 100)} pts</span></button>`;
  }).join("");
  return `<div style="--lab:176px">${rows}${axisRow(mx, ticks, "db-axis")}</div>`;
}
function coHeat(s) {
  const per = s.per, k = per.length; if (k < 2) return null;
  const vals = []; for (let i = 1; i < k; i++) for (let j = 0; j < i; j++) vals.push(s.co[i][j]);
  const hi = Math.max(1, ...vals), step = (v) => (v ? Math.max(1, Math.min(6, Math.ceil((v / hi) * 6))) : 0);
  let h = `<table class="heat"><caption class="sr">Interviews raising both themes</caption>`;
  for (let i = 1; i < k; i++) {
    h += `<tr><th scope="row" class="rh">${esc(per[i].t.name)}</th>`;
    for (let j = 0; j < k - 1; j++) h += j < i ? `<td><button type="button" class="cell s${step(s.co[i][j])}" data-act="pair" data-a="${esc(per[i].t.id)}" data-b="${esc(per[j].t.id)}" aria-label="${esc(per[i].t.name)} with ${esc(per[j].t.name)}: ${s.co[i][j]} interviews">${s.co[i][j]}</button></td>` : "<td></td>";
    h += "</tr>";
  }
  return { html: h + `<tr><td></td>${per.slice(0, k - 1).map((p) => `<th scope="col" style="vertical-align:top;max-width:96px">${esc(p.t.name)}</th>`).join("")}</tr></table>`, hi };
}
const scaleKey = (lo, hi) => `<span class="scale" aria-hidden="true">${lo}${[1, 2, 3, 4, 5, 6].map((i) => `<i style="background:var(--g${i})"></i>`).join("")}${hi}</span>`;

/* ---------- views ---------- */
const btn = (label, { act, id, primary, quiet, cost, href, disabled, key, type = "button" } = {}) => {
  const cls = "btn" + (primary ? " btn-p" : "") + (quiet ? " btn-q" : "");
  const frame = primary || quiet ? "" : ink("b" + label + (key || ""));
  const c = cost ? `<span class="cost">${esc(cost)}</span>` : "";
  if (href) return `<a class="${cls}" href="${href}">${frame}${label}${c}</a>`;
  return `<button class="${cls}" type="${type}" data-act="${act || ""}" ${id ? `data-id="${esc(id)}"` : ""} ${disabled ? "disabled" : ""}>${frame}${label}${c}</button>`;
};
const head = (eyebrow, title, meta = [], actions = "", attrib = "") =>
  `<div class="head"><div class="head-t"><span class="eyebrow">${eyebrow}</span><h1>${title}</h1>${meta.length ? `<div class="meta">${meta.map((m) => `<span>${m}</span>`).join("")}</div>` : ""}${attrib}</div><div class="head-a">${actions}</div></div>${rule("head" + title, false)}`;
const sec = (title, right = "", sub = "") => `<div class="sec-h"><div class="row"><h2>${title}</h2>${sub ? `<span class="meta"><span>${sub}</span></span>` : ""}</div><div class="row">${right}</div></div>`;
const quoteBlock = (t, size = "") => `<blockquote class="quote ${size}">${QM}<p>${esc(t)}</p></blockquote>`;
const tone = (s) => (s < 0 ? `<span class="tag tag-r">negative</span>` : s > 0 ? `<span class="tag">positive</span>` : "");
const projName = () => A().project || "Customer discovery";

function vGate() {
  return `<main class="gate"><form class="gate-card frame stack" data-form="gate">${ink("gate")}
    <span class="brand">Thrive</span><h1>${icon("lock")}<span>Locked</span></h1>
    <div class="field"><label for="pass">Passphrase</label><input class="inp" id="pass" name="pass" type="password" autocomplete="current-password" required></div>
    <label class="row check"><input type="checkbox" name="remember" checked> Remember on this device</label>
    ${S.gateErr ? `<p class="tag tag-r" role="alert"><i class="dot dot-r"></i>${esc(S.gateErr)}</p>` : ""}
    ${btn(S.busy === "unlock" ? "Unlocking…" : "Unlock", { act: "unlock", primary: true, type: "submit", disabled: S.busy === "unlock" })}
  </form></main>`;
}
function vRail() {
  const s = stats(), cur = S.route === "transcript" ? "transcripts" : S.route;
  const item = (r, label, end = "") => `<a class="nav-i${cur === r ? " on" : ""}" href="#${r}"${cur === r ? ' aria-current="page"' : ""}><span class="lbl">${label}${cur === r ? scribble("nav" + r) : ""}</span><span class="end">${end}</span></a>`;
  const total = Object.keys(S.transcripts).length || s.n;
  return `<a class="brand" href="#analysis">Thrive</a>
  <div class="proj"><span class="proj-name">${esc(projName())}</span><span class="meta"><span>${fmtN(total)} transcripts</span><span>${fmtN(s.n)} analyzed</span></span></div>
  ${rule("rail-top")}
  <div class="nav"><a class="btn btn-p" href="#add">Add transcript</a>
    <div class="nav-g"><span class="eyebrow nav-h">Read</span>${item("analysis", "Analysis", lm())}${item("transcripts", "Transcripts", `${s.waiting.length ? `<span class="tag tag-r">${s.waiting.length}</span>` : ""}${fmtN(total)}`)}</div>
    <div class="nav-g"><span class="eyebrow nav-h">Report</span>${item("codebook", "Codebook", fmtN(codebook().length))}${item("export", "Export")}</div></div>
  <div class="rail-foot">${rule("rail-foot")}<button class="nav-i" type="button" data-act="lock">${icon("lock")}<span class="lbl">Lock</span></button></div>`;
}
function vTop() {
  const n = S.notice, b = S.busy;
  const status = b ? `<span class="tag tag-m"><i class="dot"></i>${esc(b)}</span>` : S.loading ? `<span class="tag"><i class="dot dot-o"></i>Loading</span>` : n ? `<span class="tag ${n.kind === "err" ? "tag-r" : "tag-m"}"><i class="dot${n.kind === "err" ? " dot-r" : ""}"></i>${esc(n.text)}</span>` : S.apiErr ? `<span class="tag tag-r"><i class="dot dot-r"></i>${S.apiErr === "rate" ? "GitHub limit · transcripts list paused" : "Offline · showing last analysis"}</span>` : "";
  return `<button class="ibtn menu-btn" type="button" data-act="nav" aria-label="Open menu" aria-expanded="${S.navOpen}">${icon("menu")}</button>
  <div class="status" role="status" aria-live="polite">${status}</div>
  <button class="ibtn" type="button" data-act="reload" aria-label="Reload from GitHub">${svg("icon", "0 0 20 20", '<path class="hd" d="M16,10 C16,13.4 13.3,16.2 10,16.2 C6.7,16.2 4,13.4 4,10 C4,6.6 6.7,3.8 10,3.8 C12,3.8 13.7,4.7 14.8,6.2 M15.2,2.8 L15,6.6 L11.3,6.3"></path>')}</button>
  <button class="ibtn" type="button" data-act="theme-toggle" aria-label="Switch to ${S.dark ? "light" : "dark"} theme">${icon(S.dark ? "sun" : "moon")}</button>`;
}
function vAnalysis() {
  const s = stats(), an = A();
  let body = head("Analysis", esc(projName()), [`${fmtN(s.n)} transcripts analyzed`, `${fmtN(s.units.length)} excerpts`, `${codebook().length} themes`, an.updatedAt ? `updated ${ago(an.updatedAt)}` : "no analysis yet"], "", an.updatedAt ? byClaude(`Claude · ${fmtDate(new Date(an.updatedAt).toISOString())}`) : "");
  if (s.waiting.length) body += `<a class="card frame stack-s waiting" href="#transcripts">${ink("wait", "ink-dash ink-m")}<div class="row-b"><h2>${s.waiting.length} waiting for analysis</h2><span class="meta"><span>${s.waiting.slice(0, 4).map((t) => esc(t.title)).join(" · ")}${s.waiting.length > 4 ? " · …" : ""}</span></span></div></a>`;
  if (!s.n) return body + (Object.keys(S.transcripts).length ? "" : `<div class="grid" style="align-items:start"><div class="c7">${dropZone("first")}</div></div>`);
  const { mx, ticks } = niceAxis(Math.max(...s.per.map((x) => x.share)));
  const prev = hbars(s.per.map((x) => ({ id: x.t.id, label: x.t.name, v: x.share, sub: `${x.entries.length} interviews` })), { mx, ticks, sel: S.insp?.kind === "theme" ? S.insp.id : null });
  const tv = tableView(["Theme", "Interviews", "Share", "Excerpts", "Negative", "Positive"], s.per.map((x) => [x.t.name, fmtN(x.entries.length), pct(x.share), fmtN(x.excerpts), fmtN(x.neg), fmtN(x.pos)]));
  const syn = an.synthesis;
  body += `<div class="grid">
    <div class="c7 chart">${sec("Prevalence", level(), `share of ${fmtN(s.n)} interviews`)}${prev}${tv}</div>
    <div class="c5 stack">${sec("Synthesis", "", syn ? `${s.n} interviews` : "")}${rule("syn")}${syn ? `<div class="md">${mdHtml(syn.md, syn.quotes)}</div>` : `<p class="muted">No synthesis yet</p>`}</div>`;
  if (s.K) body += `<div class="c12 chart">${sec("Latest vs earlier", `<span class="legend"><span><i class="lg-e"></i>earlier ${s.n - s.K}</span><span><i class="lg-c"></i>latest ${s.K}</span></span>`, "share of interviews")}${trendChart(s)}</div>`;
  const co = coHeat(s);
  if (co) body += `<div class="c12 chart">${sec("Co-occurrence", scaleKey(0, co.hi), "interviews raising both")}<div class="tbl-w">${co.html}</div></div>`;
  if (an.notes) body += `<div class="c12 stack">${sec("Notes", byClaude("Claude"))}<div class="md">${mdHtml(an.notes)}</div></div>`;
  return body + "</div>";
}
function vTranscripts() {
  const s = stats(), analyzed = new Set(Object.keys(A().interviews || {}));
  const all = new Map(); for (const t of Object.values(S.transcripts)) all.set(t.id, t); for (const iv of s.coded) if (!all.has(iv.id)) all.set(iv.id, { id: iv.id, title: iv.title, who: iv.who, date: iv.date, words: iv.words });
  const byId = Object.fromEntries(s.coded.map((c) => [c.id, c]));
  const rows = [...all.values()].sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.addedAt || 0) - (a.addedAt || 0)).map((t) => {
    const th = [...new Set((byId[t.id]?.units || []).flatMap((u) => u.th))];
    return `<tr><td class="l">${esc(fmtDate(t.date))}</td><th scope="row" class="l"><a class="tl" href="#t-${esc(t.id)}">${esc(t.title)}</a></th><td class="l" style="font-family:var(--f-sans)">${esc(t.who)}</td><td>${fmtN(t.words)}</td><td class="l" style="font-family:var(--f-sans)"><span class="row" style="gap:var(--s1)">${th.slice(0, 3).map((x) => `<span class="tag tag-m">${esc(thName(x))}</span>`).join("")}${th.length > 3 ? `<span class="tag">+${th.length - 3}</span>` : ""}</span></td><td class="l" style="font-family:var(--f-sans)">${analyzed.has(t.id) ? `<span class="row" style="flex-wrap:nowrap"><i class="dot"></i>analyzed</span>` : `<span class="row" style="flex-wrap:nowrap"><i class="dot dot-o"></i>waiting</span>`}</td></tr>`;
  }).join("");
  return head("Transcripts", "Transcripts", [`${fmtN(all.size)} total`, `${fmtN(analyzed.size)} analyzed`, `${fmtN(s.waiting.length)} waiting`], btn("Add transcript", { href: "#add", primary: true }))
    + (all.size ? `<div class="tbl-w"><table class="t"><thead><tr><th class="l" scope="col">Date</th><th class="l" scope="col">Title</th><th class="l" scope="col">Participant</th><th scope="col">Words</th><th class="l" scope="col">Themes</th><th class="l" scope="col">Status</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="muted">None yet</p>`);
}
function vTranscript() {
  const id = S.param, t = S.transcripts[id], iv = interviews().find((x) => x.id === id);
  if (!t && !iv) return head("Transcript", "Not found") + btn("Transcripts", { href: "#transcripts" });
  const m = t || iv, c = S.confirm === "del-" + id;
  const acts = t ? (c ? btn("Delete · confirm", { act: "del", id, primary: true }) + btn("Cancel", { act: "cancel", quiet: true }) : btn("Delete", { act: "ask-del", id, quiet: true })) : "";
  const list = (iv?.units || []).map((u) => `<article class="unit">${quoteBlock(u.t)}<div class="row">${u.th.length ? u.th.map((x) => `<span class="tag tag-m"><i class="dot"></i>${esc(thName(x))}</span>`).join("") : `<span class="tag">no theme</span>`}${tone(u.s)}</div></article>${rule("u" + id + u.id)}`).join("");
  return head("Transcript", esc(m.title), [esc(fmtDate(m.date)), esc(m.who || "–"), `${fmtN(m.words)} words`, iv ? `${iv.units.length} excerpts` : "waiting for analysis"], acts)
    + `<div class="grid"><div class="c8 stack-s">${iv?.summary ? `<div class="md">${mdHtml(iv.summary)}</div>${rule("sum" + id)}` : ""}${list || `<p class="muted">Not analyzed</p>`}</div>
       <div class="c4 stack">${sec("Full text")}${t ? `<details class="tv"${iv ? "" : " open"}><summary>${fmtN(t.words)} words</summary><p class="pre">${esc(t.text)}</p></details>` : `<p class="muted">Removed</p>`}</div></div>`;
}
function dropZone(key) {
  return `<label class="drop frame" for="file-${key}">${ink("drop" + key, "ink-dash")}${DROP_ART}
    <div class="row" style="justify-content:center">${["TXT", "MD", "DOCX", "VTT", "SRT"].map((x) => `<span class="tag">${x}</span>`).join("")}</div>
    <span class="btn btn-p" aria-hidden="true">Choose files</span>
    <input class="sr" id="file-${key}" type="file" accept=".txt,.md,.markdown,.docx,.vtt,.srt,text/plain,text/markdown" multiple data-act="files"></label>`;
}
function vAdd() {
  const f = S.form || {}, w = words(f.text || "") + S.drops.reduce((a, x) => a + words(x.text), 0), n = S.drops.length + ((f.text || "").trim() ? 1 : 0);
  const tokenField = S.token ? "" : `<div class="field"><label for="ad-token">GitHub token</label><input class="inp" id="ad-token" name="token" type="password" autocomplete="off" spellcheck="false"><span class="meta"><a class="tl" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">New fine-grained token</a><span>contents: read and write</span></span></div>`;
  const drops = S.drops.length ? `<ul class="stack-s">${S.drops.map((d, i) => `<li class="row-b" style="flex-wrap:nowrap"><span class="row" style="flex-wrap:nowrap;min-width:0">${icon("check")}<span class="ell">${esc(d.title)}</span></span><span class="row" style="flex-wrap:nowrap"><span class="meta"><span>${fmtN(words(d.text))} words</span></span><button class="ibtn" type="button" data-act="undrop" data-id="${i}" aria-label="Remove ${esc(d.title)}">${icon("x")}</button></span></li>`).join("")}</ul>` : "";
  return head("Add", "Add transcript", [`${fmtN(Object.keys(S.transcripts).length)} in ${esc(projName())}`]) + `<form class="grid" data-form="add" style="align-items:start">
    <div class="c8 stack">
      <div class="grid" style="gap:var(--s4)">
        <div class="field c5"><label for="ad-title">Title</label><input class="inp" id="ad-title" name="title" value="${esc(f.title || "")}" placeholder="Choreographer interview" autocomplete="off"></div>
        <div class="field c4"><label for="ad-who">Participant</label><input class="inp" id="ad-who" name="who" value="${esc(f.who || "")}" placeholder="P07 · freelance choreographer" autocomplete="off"></div>
        <div class="field c3"><label for="ad-date">Date</label><input class="inp" id="ad-date" name="date" type="date" value="${esc(f.date || today())}"></div>
      </div>
      <div class="field"><label for="ad-text">Transcript</label><textarea class="inp" id="ad-text" name="text" rows="16">${esc(f.text || "")}</textarea></div>
    </div>
    <div class="c4 stack">${dropZone("add")}${drops}${tokenField}
      ${btn(S.busy ? "Saving…" : n > 1 ? `Save ${n} transcripts` : "Save transcript", { act: "save", primary: true, cost: w ? fmtN(w) + " words" : "", disabled: !!S.busy })}
      ${S.token ? `<button class="btn btn-q" type="button" data-act="forget-token">Forget token</button>` : ""}
    </div></form>`;
}
function vCodebook() {
  const s = stats(), by = Object.fromEntries(s.per.map((x) => [x.t.id, x]));
  return head("Codebook", "Codebook", [`${codebook().length} themes`, A().updatedAt ? `updated ${ago(A().updatedAt)}` : ""], "", codebook().length ? byClaude("Claude, reviewed in chat") : "")
    + `<div class="stack-l">${codebook().map((t) => `<section class="card frame stack" aria-label="${esc(t.name)}">${ink("cb" + t.id, "ink-soft")}<h2>${esc(t.name)}</h2><p class="def">${esc(t.definition)}</p>
      <div class="grid" style="gap:var(--s4)"><div class="c6 row" style="flex-wrap:nowrap;align-items:flex-start">${icon("check")}<span>${esc(t.include || "–")}</span></div><div class="c6 row" style="flex-wrap:nowrap;align-items:flex-start">${icon("x")}<span>${esc(t.exclude || "–")}</span></div></div>
      <div class="meta"><span>${fmtN(by[t.id]?.entries.length || 0)} interviews</span><span>${fmtN(by[t.id]?.excerpts || 0)} excerpts</span></div></section>`).join("") || `<p class="muted">No codebook yet</p>`}</div>`;
}
function buildExport() {
  const s = stats(), an = A(), L = [];
  L.push(`# ${projName()} — latest analysis`, "", `Exported ${new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })} · analysis updated ${an.updatedAt ? new Date(an.updatedAt).toLocaleDateString("en-US") : "never"} · ${s.n} transcripts analyzed of ${Math.max(s.n, Object.keys(S.transcripts).length)} · ${s.units.length} excerpts · evidence level: exploratory (coded by Claude, not yet checked against human coding)`, "");
  L.push("## Themes", "", "| Theme | Interviews | Share | Excerpts | Negative | Positive |", "|---|---:|---:|---:|---:|---:|");
  for (const x of s.per) L.push(`| ${x.t.name} | ${x.entries.length} | ${pct(x.share)} | ${x.excerpts} | ${x.neg} | ${x.pos} |`);
  if (s.K) { L.push("", `## Latest ${s.K} vs earlier ${s.n - s.K}`, ""); for (const t of s.trend) L.push(`- ${t.t.name}: ${pct(t.late)} latest, ${pct(t.early)} earlier`); }
  if (an.synthesis) {
    const q = an.synthesis.quotes || {}, sub = String(an.synthesis.md).replace(/\[(Q\d+)\]/g, (m, k) => { const r = q[k], iv = r && interviews().find((x) => x.id === r.i), u = iv?.units[r.x]; return u ? `(“${u.t}” — ${iv.who || iv.title})` : ""; });
    L.push("", "## Synthesis", "", sub);
  }
  L.push("", "## Evidence");
  for (const x of s.per) {
    L.push("", `### ${x.t.name}`, "", x.t.definition, "");
    for (const e of x.entries) for (const u of e.units.filter((u) => u.th.includes(x.t.id)).slice(0, 2)) L.push(`> “${u.t}”`, `> — ${e.who || "participant"}, ${e.title}, ${e.date}`, "");
  }
  L.push("## Codebook", ""); for (const t of codebook()) L.push(`- **${t.name}**: ${t.definition} Include: ${t.include || "–"} Exclude: ${t.exclude || "–"}`);
  L.push("", "## Transcripts", ""); for (const e of s.coded.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""))) L.push(`- ${e.date} · ${e.who || "–"} · ${e.title} · ${[...new Set(e.units.flatMap((u) => u.th))].map(thName).join(", ") || "no themes"}`);
  for (const t of s.waiting) L.push(`- ${t.date} · ${t.who || "–"} · ${t.title} · waiting for analysis`);
  return L.join("\n");
}
const toTxt = (md) => md.replace(/^#{1,6}\s*/gm, "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/^\|?-{3}.*$/gm, "").replace(/\|/g, "  ").replace(/^>\s?/gm, "    ");
const slug = () => projName().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "thrive";
function vExport() {
  const md = buildExport(); S.exportMd = md;
  return head("Export", "Latest analysis", [`${slug()}-analysis.md`, `${fmtN(md.length)} characters`], btn("Download .md", { act: "dl-md", primary: true }) + btn("Download .txt", { act: "dl-txt" }) + btn("Copy", { act: "copy" }))
    + `<div class="paper frame">${ink("paper", "ink-soft")}<p class="pre">${esc(md)}</p></div>`;
}
function vInsp() {
  const i = S.insp; if (!i) return "";
  const s = stats(); let title = "", meta = [], items = [];
  if (i.kind === "theme") {
    const x = s.per.find((y) => y.t.id === i.id); if (!x) return "";
    title = x.t.name; meta = [`${x.entries.length} interviews`, `${x.excerpts} excerpts`];
    items = x.entries.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "")).flatMap((e) => e.units.filter((u) => u.th.includes(i.id)).map((u) => ({ e, u })));
  } else if (i.kind === "pair") {
    title = `${thName(i.a)} + ${thName(i.b)}`;
    const ents = s.coded.filter((e) => [i.a, i.b].every((t) => e.units.some((u) => u.th.includes(t))));
    meta = [`${ents.length} interviews`]; items = ents.flatMap((e) => e.units.filter((u) => u.th.some((t) => t === i.a || t === i.b)).map((u) => ({ e, u })));
  } else {
    const e = s.coded.find((x) => x.id === i.e), u = e?.units[i.x]; if (!u) return "";
    title = e.title; meta = [esc(e.who || "–"), esc(fmtDate(e.date))]; items = [{ e, u }];
  }
  const shown = items.slice(0, S.more);
  return `<div class="row-b" style="flex-wrap:nowrap"><div class="stack-s" style="gap:0;min-width:0"><span class="eyebrow">Evidence</span><h2>${esc(title)}</h2></div><button class="ibtn" type="button" data-act="close-insp" aria-label="Close evidence">${icon("x")}</button></div>
  <div class="meta">${meta.map((m) => `<span>${m}</span>`).join("")}<span>showing ${shown.length}</span></div>${rule("insp", false)}
  <div>${shown.map(({ e, u }) => `<article class="unit">${quoteBlock(u.t)}<span class="ref">${esc(e.who || "participant")} · ${esc(e.title)} · ${esc(fmtDate(e.date))}</span>
    <div class="row">${u.th.map((t) => `<span class="tag tag-m"><i class="dot"></i>${esc(thName(t))}</span>`).join("")}${tone(u.s)}<a class="btn btn-q" href="#t-${esc(e.id)}">Transcript</a></div></article>${rule("iu" + e.id + u.id)}`).join("")}</div>
  ${items.length > shown.length ? btn(`Show ${Math.min(12, items.length - shown.length)} more`, { act: "more" }) : ""}`;
}
function vMain() {
  if (S.loading && !S.analysis && !Object.keys(S.transcripts).length) return head("Thrive", "Loading") + `<div class="skel" aria-hidden="true"></div>`;
  return ({ analysis: vAnalysis, transcripts: vTranscripts, transcript: vTranscript, add: vAdd, codebook: vCodebook, export: vExport }[S.route] || vAnalysis)();
}

/* ---------- render ---------- */
function renderTop() { const t = $("#top"); if (t) t.innerHTML = vTop(); }
function render() {
  const root = $("#root");
  root.className = "thr" + (S.dark ? " dark" : "") + (S.navOpen ? " nav-open" : "");
  document.body.classList.toggle("dk", S.dark);
  if (S.locked) { $("#app").hidden = true; $("#gate").hidden = false; $("#gate").innerHTML = vGate(); return; }
  $("#app").hidden = false; $("#gate").hidden = true; $("#gate").innerHTML = "";
  $("#rail").innerHTML = vRail(); renderTop();
  const hold = S.route === "add" && document.activeElement && $("#main").contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if (!hold) $("#main").innerHTML = `<div class="page">${vMain()}</div>`;
  const insp = S.route === "analysis" && S.insp ? vInsp() : "";
  $("#app").classList.toggle("has-insp", !!insp); $("#insp").hidden = !insp; $("#insp").innerHTML = insp;
}
const rerenderMain = () => { $("#main").innerHTML = `<div class="page">${vMain()}</div>`; };
function revealInsp() { if (S.insp && $("#root").clientWidth <= 1180) $("#insp")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
function readForm(f) { const o = {}; for (const el of f.querySelectorAll("input[name],textarea[name]")) o[el.name] = el.type === "checkbox" ? el.checked : el.value; return o; }

function route() {
  const h = location.hash.replace(/^#/, "") || "analysis";
  if (h.startsWith("t-")) { S.route = "transcript"; S.param = h.slice(2); }
  else { S.route = ["analysis", "transcripts", "add", "codebook", "export"].includes(h) ? h : "analysis"; S.param = null; }
  if (S.route !== "add") { S.form = null; S.drops = []; }
  S.confirm = null; S.navOpen = false; render(); window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* ---------- files ---------- */
function cleanCaptions(t) {
  return t.replace(/^WEBVTT.*$/m, "").split(/\r?\n/).filter((l) => !/^\d+$/.test(l.trim()) && !/-->/.test(l) && !/^(NOTE|STYLE)\b/.test(l.trim())).join("\n").replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim();
}
let mammothP = null;
const loadMammoth = () => mammothP || (mammothP = new Promise((res, rej) => { const s = document.createElement("script"); s.src = DOCX_LIB.src; s.integrity = DOCX_LIB.sri; s.crossOrigin = "anonymous"; s.onload = () => res(window.mammoth); s.onerror = () => { mammothP = null; rej(new Error("docx")); }; document.head.append(s); }));
async function readFiles(list) {
  for (const f of list) {
    const ext = (f.name.match(/\.([a-z0-9]+)$/i)?.[1] || "").toLowerCase(); let text = "";
    try {
      if (ext === "docx") text = (await (await loadMammoth()).extractRawText({ arrayBuffer: await f.arrayBuffer() })).value;
      else if (["txt", "md", "markdown", "vtt", "srt"].includes(ext) || /^text\//.test(f.type)) { text = await f.text(); if (ext === "vtt" || ext === "srt") text = cleanCaptions(text); }
      else { note("err", `${f.name}: unsupported type`); continue; }
    } catch (e) { note("err", `${f.name}: could not read`); continue; }
    text = text.trim(); if (text) S.drops.push({ title: f.name.replace(/\.[a-z0-9]+$/i, ""), text, date: new Date(f.lastModified || Date.now()).toISOString().slice(0, 10) });
  }
  const fe = $("#main form[data-form=add]"); if (fe) S.form = readForm(fe);
  if (S.route !== "add") location.hash = "#add"; else rerenderMain();
}

/* ---------- events ---------- */
document.addEventListener("change", (ev) => { if (ev.target.dataset.act === "files") readFiles([...ev.target.files]); });
document.addEventListener("input", (ev) => { const f = ev.target.closest("form[data-form=add]"); if (f) { S.form = readForm(f); const c = f.querySelector('[data-act="save"] .cost'); if (c) c.textContent = fmtN(words(S.form.text || "") + S.drops.reduce((a, x) => a + words(x.text), 0)) + " words"; } });
document.addEventListener("submit", (ev) => { ev.preventDefault(); if (ev.target.dataset.form === "gate") unlock(ev.target); });
["dragenter", "dragover"].forEach((n) => document.addEventListener(n, (ev) => { if (!S.locked && [...(ev.dataTransfer?.types || [])].includes("Files")) { ev.preventDefault(); $("#root").classList.add("dropping"); } }));
document.addEventListener("dragleave", (ev) => { if (!ev.relatedTarget) $("#root").classList.remove("dropping"); });
document.addEventListener("drop", (ev) => { if (S.locked || !ev.dataTransfer?.files?.length) return; ev.preventDefault(); $("#root").classList.remove("dropping"); readFiles([...ev.dataTransfer.files]); });
async function unlock(form) {
  const f = readForm(form); if (!f.pass) return;
  S.busy = "unlock"; S.gateErr = null; render();
  try {
    const key = await deriveKey(f.pass, S.meta);
    if ((await unseal(key, S.meta.check)) !== "thrive") throw 0;
    S.key = key; S.locked = false; if (f.remember) await keyStore.set(key);
  } catch (e) { S.gateErr = "Wrong passphrase"; }
  S.busy = null; render(); if (!S.locked) { route(); loadAll(); }
}
async function save(el) {
  const form = el.closest("form"), f = readForm(form);
  if (f.token) { S.token = f.token.trim(); try { localStorage.setItem("thrive-gh-token", S.token); } catch (e) {} }
  if (!S.token) { note("err", "GitHub token needed"); form.querySelector("#ad-token")?.focus(); return; }
  const pasted = !!(f.text || "").trim();
  const items = S.drops.map((d) => ({ ...d, who: pasted ? "" : (f.who || "").trim() }));
  if (pasted) items.push({ title: (f.title || "").trim() || `Interview ${Object.keys(S.transcripts).length + 1}`, who: (f.who || "").trim(), date: f.date || today(), text: f.text.trim() });
  if (!items.length) { form.querySelector("textarea")?.focus(); return; }
  S.busy = "Encrypting and saving"; render(); let done = 0;
  try {
    for (const it of items) { const id = stamp(); await writeTranscript({ id, title: it.title, who: it.who, date: it.date || today(), text: it.text, words: words(it.text), addedAt: Date.now(), addedBy: "page" }); done++; }
    S.drops = []; S.form = null; S.busy = null; note("ok", `${done} saved · encrypted`); location.hash = "#transcripts"; render();
  } catch (e) { S.busy = null; render(); writeFail(e); if (done) note("err", `${done} of ${items.length} saved`); }
}
document.addEventListener("click", async (ev) => {
  if (S.navOpen && !ev.target.closest(".rail") && !ev.target.closest('[data-act="nav"]')) { S.navOpen = false; render(); return; }
  const el = ev.target.closest("[data-act]"); if (!el || el.disabled) return;
  const a = el.dataset.act, id = el.dataset.id;
  switch (a) {
    case "nav": S.navOpen = !S.navOpen; render(); break;
    case "theme-toggle": S.dark = !S.dark; try { localStorage.setItem("thrive-theme", S.dark ? "dark" : "light"); } catch (e) {} render(); break;
    case "reload": loadAll(); break;
    case "lock": await keyStore.clear(); S.key = null; S.locked = true; S.transcripts = {}; S.analysis = null; S.insp = null; history.replaceState(null, "", location.pathname); render(); $("#pass")?.focus(); break;
    case "theme": S.insp = S.insp?.kind === "theme" && S.insp.id === id ? null : { kind: "theme", id }; S.more = 12; render(); revealInsp(); break;
    case "pair": S.insp = { kind: "pair", a: el.dataset.a, b: el.dataset.b }; S.more = 12; render(); revealInsp(); break;
    case "quote": { const q = A().synthesis?.quotes?.[el.dataset.q]; if (q) { S.insp = { kind: "quote", e: q.i, x: q.x }; render(); revealInsp(); } break; }
    case "close-insp": S.insp = null; render(); break;
    case "more": S.more += 12; render(); break;
    case "undrop": S.drops.splice(Number(id), 1); rerenderMain(); break;
    case "save": save(el); break;
    case "forget-token": S.token = null; try { localStorage.removeItem("thrive-gh-token"); } catch (e) {} rerenderMain(); break;
    case "ask-del": S.confirm = "del-" + id; render(); break;
    case "cancel": S.confirm = null; render(); break;
    case "del": S.busy = "Removing"; render(); try { await deleteTranscript(id); S.busy = null; note("ok", "Removed"); location.hash = "#transcripts"; } catch (e) { S.busy = null; render(); writeFail(e); } break;
    case "dl-md": case "dl-txt": { const md = S.exportMd || buildExport(), txt = a === "dl-txt"; const url = URL.createObjectURL(new Blob([txt ? toTxt(md) : md], { type: "text/plain;charset=utf-8" })); const l = document.createElement("a"); l.href = url; l.download = `${slug()}-analysis.${txt ? "txt" : "md"}`; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); break; }
    case "copy": try { await navigator.clipboard.writeText(S.exportMd || buildExport()); note("ok", "Copied"); } catch (e) { note("err", "Copy blocked · select the text"); } break;
  }
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") { if (S.navOpen) { S.navOpen = false; render(); } else if (S.insp) { S.insp = null; render(); } }
  if ((ev.metaKey || ev.ctrlKey) && ev.key === "Enter") { const b = $('#main [data-act="save"]'); if (b) { ev.preventDefault(); b.click(); } }
});

/* ---------- boot ---------- */
(async function boot() {
  render();
  try { S.meta = await getJSON("data/meta.json"); } catch (e) { S.gateErr = "Vault not found"; render(); return; }
  const k = await keyStore.get();
  if (k) { try { if ((await unseal(k, S.meta.check)) === "thrive") { S.key = k; S.locked = false; } } catch (e) { await keyStore.clear(); } }
  render(); if (!S.locked) { route(); loadAll(); } else $("#pass")?.focus();
})();
