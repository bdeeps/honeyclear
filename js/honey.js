// Shared parts for HoneyClear: palette, chart boards, particles, layout helpers, the hexagonal comb and a bee.
// The boards, particles and layout helpers follow CandleClear's (js/candle.js).
import { THREE, M, arrow, clamp, lerp, smooth } from './kit.js';
export { THREE, M, clamp, lerp, smooth };
export const TAU = Math.PI * 2;
export const COL0 = { hot: '#ff7a59', cold: '#6fb6ff', heat: '#ffb547', oil: '#f2c14e', ok: '#5ce1a9', violet: '#c49bff', text: '#e8eef8', bad: '#ff5d5d', smoke: '#9aa0ad', blue: '#6f9dff', clay: '#d0764a', led: '#8ef0ff' };
export const hex = (c) => new THREE.Color(c).getHex();
export const hexOf = (c) => '#' + new THREE.Color(c).getHexString();
export const fmt0 = (v) => Math.round(v).toLocaleString('en-IN');
export const fmtGh = (v) => (v >= 10 ? v.toFixed(0) : v.toFixed(1)) + ' g/h';
export const fmtW = (W) => (W >= 1e6 ? (W / 1e6).toFixed(1) + ' MW' : W >= 1000 ? (W / 1000).toFixed(1) + ' kW' : W >= 10 ? Math.round(W) + ' W' : W >= 0.1 ? W.toFixed(1) + ' W' : (W * 1000).toFixed(0) + ' mW');
export const fmtLm = (v) => (v >= 1e5 ? fmtIN(v) : v >= 1000 ? fmt0(v) : v >= 10 ? v.toFixed(0) : v.toFixed(1)) + ' lm';
export const fmtH = (h) => (!isFinite(h) ? 'not burning' : h >= 10 ? Math.round(h) + ' h' : `${Math.floor(h)} h ${String(Math.round((h % 1) * 60)).padStart(2, '0')} min`);
export const fmtS = (t) => (t >= 90 ? (t / 60).toFixed(1) + ' min' : t >= 10 ? Math.round(t) + ' s' : t.toFixed(1) + ' s');
export const fmtIN = (n) => (n >= 1e7 ? (n / 1e7).toFixed(2) + ' crore' : n >= 1e5 ? (n / 1e5).toFixed(2) + ' lakh' : fmt0(n));
export const link = (slug, name, hash = '') => `<a href="https://glassbox.how/${slug}/${hash ? '#' + hash : ''}">${name}</a>`;
export const inReel = () => document.body.classList.contains('gb-reel');
// On a phone the readout sits over the stage, so it is cut to its heading and first four rows.
export const ro = (html) => (window.innerWidth < 560 ? html.replace(/<small>[\s\S]*<\/small>/, '').split('<div class="row">').slice(0, 5).join('<div class="row">') : html);
export function panelBg(g, w, h) { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(10,12,18,.9)'; g.fillRect(0, 0, w, h); }
export function board(root, w, h, pxW, pxH, draw, pos) {
  const c = document.createElement('canvas'); c.width = pxW; c.height = pxH;
  const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const redraw = () => { draw(g, pxW, pxH); tex.needsUpdate = true; };
  redraw();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
  m.position.set(...pos); root.add(m);
  return { tex, redraw, canvas: c, mesh: m };
}
export function axes(g, w, h, { x0 = 84, x1 = w - 28, y0 = h - 64, y1 = 70, xMax, yMax, xMin = 0, yMin = 0, xTicks, yTicks, xFmt = String, yFmt = String, xLabel = '', yLabel = '', logX = false, logY = false }) {
  const fx = (v) => (logX ? Math.log(v) : v), fy = (v) => (logY ? Math.log(v) : v);
  const X = (x) => x0 + ((fx(x) - fx(xMin)) / (fx(xMax) - fx(xMin))) * (x1 - x0);
  const Y = (y) => y0 - ((fy(Math.max(y, logY ? yMin : -1e99)) - fy(yMin)) / (fy(yMax) - fy(yMin))) * (y0 - y1);
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '19px sans-serif';
  for (const t of xTicks) { g.beginPath(); g.moveTo(X(t), y1); g.lineTo(X(t), y0); g.stroke(); const s = xFmt(t); g.fillText(s, X(t) - g.measureText(s).width / 2, y0 + 26); }
  for (const t of yTicks) { g.beginPath(); g.moveTo(x0, Y(t)); g.lineTo(x1, Y(t)); g.stroke(); const s = yFmt(t); g.fillText(s, x0 - 10 - g.measureText(s).width, Y(t) + 6); }
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0); g.lineTo(x1, y0); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '18px sans-serif';
  if (xLabel) g.fillText(xLabel, x1 - g.measureText(xLabel).width, y0 + 52);
  if (yLabel) g.fillText(yLabel, x0 + 8, y1 - 10);
  return { X, Y, x0, x1, y0, y1 };
}
export function title(g, text, sub = '') {
  g.fillStyle = COL.text; g.font = 'bold 24px sans-serif'; g.fillText(text, 20, 34);
  if (sub) { const x = 34 + g.measureText(text).width; g.font = '17px sans-serif'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText(sub, x, 34); }
}
export function line(g, pts, X, Y, col, wdt = 5, dash = null) {
  if (pts.length < 2) return;
  g.strokeStyle = col; g.lineWidth = wdt; g.setLineDash(dash || []); g.lineJoin = 'round'; g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
  g.stroke(); g.setLineDash([]);
}
export function dot(g, x, y, col, r = 10) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
export function dashH(g, X0, X1, y, text = '', col = 'rgba(255,255,255,.5)') {
  g.strokeStyle = col; g.setLineDash([8, 6]); g.lineWidth = 2; g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); g.setLineDash([]);
  if (text) { g.font = '17px sans-serif'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText(text, X1 - g.measureText(text).width - 4, y - 8); }
}
// Horizontal bars with labels: rows [{ label, value, color, text }]. log: bars on a log scale from lo.
export function bars(g, rows, { x = 20, y = 64, w = 600, rowH = 52, labelW = 230, unit = (v) => v, max = null, font = 19, log = false, lo = 1 } = {}) {
  const mx = max ?? Math.max(1e-9, ...rows.map((r) => Math.abs(r.value))) * 1.15, span = w - labelW - 20;
  rows.forEach((r, i) => {
    const yy = y + i * rowH, k = log ? Math.log(Math.max(lo, r.value) / lo) / Math.log(mx / lo) : Math.abs(r.value) / mx, L = clamp(k, 0, 1) * span;
    g.font = `bold ${font}px sans-serif`; g.fillStyle = r.lcol || r.color; g.fillText(r.label, x, yy + 24);
    g.globalAlpha = 0.9; g.fillStyle = r.color; g.fillRect(x + labelW, yy + 6, Math.max(2, L), rowH - 18); g.globalAlpha = 1;
    g.font = `${font - 1}px sans-serif`; g.fillStyle = '#fff'; const t = r.text ?? unit(r.value), tw = g.measureText(t).width;
    const inside = x + labelW + L + 8 + tw > w; if (inside) g.fillStyle = '#111';
    g.fillText(t, inside ? x + labelW + L - tw - 8 : x + labelW + L + 8, yy + 25);
  });
}
export function wrap(g, text, x, y, maxW, lh) {
  let ln = '';
  for (const wd of text.split(' ')) { if (g.measureText(ln + wd).width > maxW && ln) { g.fillText(ln.trim(), x, y); y += lh; ln = ''; } ln += wd + ' '; }
  if (ln.trim()) { g.fillText(ln.trim(), x, y); y += lh; }
  return y;
}
export function rng(seed = 1) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------------------------------------------------------------- particles
export function bits(n, geo, { lit = false, color = 0xffffff, opacity = 1, add = false } = {}) {
  const mat = lit ? new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 }) : new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  if (opacity < 1 || add) { mat.transparent = true; mat.opacity = opacity; mat.depthWrite = false; if (add) mat.blending = THREE.AdditiveBlending; }
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false;
  const o = new THREE.Object3D(), col = new THREE.Color(color);
  for (let i = 0; i < n; i++) { mesh.setColorAt(i, col); o.position.set(0, -99, 0); o.scale.setScalar(0.0001); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
  mesh.place = (i, x, y, z, s = 1) => { o.position.set(x, y, z); o.scale.setScalar(Math.max(0.0001, s)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); };
  mesh.tint = (i, c) => mesh.setColorAt(i, c);
  mesh.done = () => { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; };
  return mesh;
}
export const dots = (n, r, color = 0xffffff, o = {}) => bits(n, new THREE.SphereGeometry(r, 8, 6), { color, ...o });
// Little puffs that drift from a source: step(dt, rate, at, vel, life).
export function puffs(parent, n, r, color, rnd, o = {}) {
  const d = dots(n, r, color, o); parent.add(d);
  const P = Array.from({ length: n }, () => ({ life: 0, max: 1, p: [0, -99, 0], v: [0, 0, 0] }));
  let acc = 0;
  return {
    mesh: d, P,
    step(dt, rate, at, vel, life = 1.2, force = null) {
      acc += rate * dt;
      for (let i = 0; i < n; i++) {
        const q = P[i];
        if (q.life <= 0 && acc >= 1) { acc -= 1; q.life = q.max = life * (0.75 + 0.5 * rnd()); q.p = at(); q.v = vel(q.p); }
        if (q.life > 0) { q.life -= dt; if (force) force(q, dt); q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; q.p[2] += q.v[2] * dt; }
        const k = q.life / q.max;
        d.place(i, q.p[0], q.p[1], q.p[2], q.life > 0 ? 0.35 + 0.65 * Math.sin(Math.PI * clamp(k, 0, 1)) : 0.0001);
      }
      if (acc > 20) acc = 20;
      d.done();
    },
    clear() { P.forEach((q) => { q.life = 0; }); acc = 0; },
  };
}
const UP = new THREE.Vector3(0, 1, 0), tmpV = new THREE.Vector3();
export function flowArrow(color, r = 0.05, head = 0.28) {
  const a = arrow(color, 1, head, r);
  a.aim = (from, dir, len) => {
    a.position.set(...from);
    tmpV.set(...dir); if (tmpV.lengthSq() < 1e-9) tmpV.set(1, 0, 0);
    a.quaternion.setFromUnitVectors(UP, tmpV.normalize());
    a.set(Math.max(0.001, len));
    if (len < 0.05) a.visible = false;
  };
  return a;
}

// ---------------------------------------------------------------- layout
// The readout covers the upper left of the stage, so models stay low on the left and the two chart
// boards stack on the right.
export const VIEW = { pos: [2.45, 5.0, 12.0], target: [2.45, 4.2, 0] };
export const REEL_VIEW = { pos: [2.6, 3.8, 12.2], target: [2.6, 3.3, 0] };
export const REEL_SQ = { pos: [-0.4, 5.4, 10.8], target: [-0.4, 5.0, 0] };
export const TALL = { pos: [-0.4, 6.3, 8.4], target: [-0.4, 5.9, 0] };
export const BW = 5.2, BH = 3.0, B1 = [6.4, 6.1, 0], B2 = [6.4, 2.85, 0];
export function fitNarrow(stage, minor = []) {
  const narrow = stage.host.clientWidth < 560;
  minor.forEach((l) => { if (l) l.visible = !narrow; });
  const y = narrow && !inReel() ? -0.2 : 0;
  if (!stage.shift || stage.shift[1] !== y) stage.setShift(0, y);
  return narrow;
}
// Chart boards sit to the right of the model. In a tall (portrait) reel they stack above the model.
// Square and 16:9 recordings get their own views.
export function reelBoards(boards, x = -0.4, stage = null, view = null) {
  const r = inReel(), asp = stage ? stage.camera.aspect : 1, wide = r && asp > 1.3, sq = r && !wide && asp > 0.8, narrow = !r && stage && stage.host.clientWidth < 560;
  boards.forEach((b, i) => {
    if (!b.home) b.home = b.mesh.position.clone();
    if (sq) { b.mesh.position.set(x, 9.2 - i * 3.5, 0); b.mesh.scale.setScalar(1.12); }
    else if (r && !wide) { b.mesh.position.set(x, 11.6 - i * 4.4, 0); b.mesh.scale.setScalar(1.42); }
    else if (narrow) { b.mesh.position.set(5.9, 4.75 - i * 2.55, 0); b.mesh.scale.setScalar(0.82); }
    else { b.mesh.position.copy(b.home); b.mesh.scale.setScalar(1); }
  });
  const v = wide ? REEL_VIEW : sq ? REEL_SQ : null;
  if (v && view) { stage.controls.autoRotate = false; if (stage.home?.pos !== v.pos) stage.setView(v.pos, v.target, 0.01); }
}



// ---------------------------------------------------------------- honey palette
export const COL = { ...COL0, honey: '#f0a91f', amber: '#ffb830', wax: '#f3dfa0', nectar: '#d9ecd0', glu: '#ffb547', fru: '#c49bff', water: '#6fb6ff', leaf: '#5ce1a9', propolis: '#8a6a2f' };
export const hx = (c) => new THREE.Color(c).getHex();

// ---------------------------------------------------------------- the comb
// Pointy-top hexagonal cells facing the camera. One instanced mesh each for walls, honey and wax caps.
// makeComb(parent, { cols, rows, R, depth, x, y }) → { n, cells:[{x,y}], set(i, level, color, cap), done() }
export function makeComb(parent, { cols = 9, rows = 7, R = 0.34, depth = 0.45, x = 0, y = 0, cut = null } = {}) {
  const root = new THREE.Group(); root.position.set(x, y, 0); parent.add(root);
  const w = Math.sqrt(3) * R, cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols - (r % 2 ? 1 : 0); c++) {
    const cx = c * w + (r % 2 ? w / 2 : 0), cy = r * 1.5 * R;
    if (!cut || cut(cx, cy)) cells.push({ x: cx - ((cols - 1) * w) / 2, y: cy - ((rows - 1) * 1.5 * R) / 2 });
  }
  const n = cells.length;
  const wallG = new THREE.CylinderGeometry(R * 0.99, R * 0.99, 1, 6, 1, true); wallG.rotateX(Math.PI / 2);
  const fillG = new THREE.CylinderGeometry(R * 0.86, R * 0.86, 1, 6, 1, false); fillG.rotateX(Math.PI / 2);
  const wallM = new THREE.MeshStandardMaterial({ color: 0xc99a3b, roughness: 0.6, side: THREE.DoubleSide });
  const fillM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0, emissive: 0x6a3a00, emissiveIntensity: 0.25 });
  const capM = new THREE.MeshStandardMaterial({ color: 0xf0dca0, roughness: 0.7 });
  const walls = new THREE.InstancedMesh(wallG, wallM, n), fills = new THREE.InstancedMesh(fillG, fillM, n), caps = new THREE.InstancedMesh(fillG, capM, n);
  [walls, fills, caps].forEach((m) => { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; root.add(m); });
  const o = new THREE.Object3D(), col = new THREE.Color();
  cells.forEach((c, i) => {
    o.position.set(c.x, c.y, depth / 2); o.scale.set(1, 1, depth); o.updateMatrix(); walls.setMatrixAt(i, o.matrix);
    fills.setMatrixAt(i, o.matrix); caps.setMatrixAt(i, o.matrix);
  });
  const api = {
    root, n, cells, R, depth,
    set(i, level, color, cap = 0) {
      const c = cells[i], L = Math.max(0.0001, level * depth * 0.96);
      o.position.set(c.x, c.y, L / 2); o.scale.set(1, 1, L); o.updateMatrix(); fills.setMatrixAt(i, o.matrix);
      fills.setColorAt(i, col.set(color));
      const k = Math.max(0.0001, cap);
      o.position.set(c.x, c.y, depth * 0.96 - 0.012 + 0.012 * k); o.scale.set(k, k, 0.05); o.updateMatrix(); caps.setMatrixAt(i, o.matrix);
    },
    done() { fills.instanceMatrix.needsUpdate = true; caps.instanceMatrix.needsUpdate = true; if (fills.instanceColor) fills.instanceColor.needsUpdate = true; },
  };
  for (let i = 0; i < n; i++) api.set(i, 0, '#ffffff', 0);
  api.done();
  return api;
}

// ---------------------------------------------------------------- the bee
// A bee points along +x. beeKit() shares geometry and materials between many bees.
export function beeKit() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 64;
  const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#2a1d12' : '#f0b23a'; g.fillRect(0, i * 8, 8, 8); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const abG = new THREE.SphereGeometry(0.5, 20, 14); abG.rotateZ(Math.PI / 2);
  return {
    abG, thG: new THREE.SphereGeometry(0.34, 16, 12), hdG: new THREE.SphereGeometry(0.22, 14, 10), wingG: new THREE.CircleGeometry(0.5, 20),
    abM: new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: 0x7a4a00, emissiveIntensity: 0 }),
    thM: new THREE.MeshStandardMaterial({ color: 0xb98427, roughness: 0.95 }),
    hdM: new THREE.MeshStandardMaterial({ color: 0x2a1d12, roughness: 0.8 }),
    wingM: new THREE.MeshBasicMaterial({ color: 0xdcefff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }),
    legM: new THREE.MeshStandardMaterial({ color: 0x2a1d12 }),
  };
}
export function makeBee(kit, scale = 0.4) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); g.scale.setScalar(scale);
  const ab = new THREE.Mesh(kit.abG, kit.abM); ab.scale.set(1.45, 0.9, 0.9); ab.position.x = -0.75; ab.castShadow = true;
  const th = new THREE.Mesh(kit.thG, kit.thM); th.position.x = 0.1; th.castShadow = true;
  const hd = new THREE.Mesh(kit.hdG, kit.hdM); hd.position.x = 0.46; hd.castShadow = true;
  const wings = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(0.05, 0.3, s * 0.12);
    const w = new THREE.Mesh(kit.wingG, kit.wingM); w.scale.set(1.7, 0.65, 1); w.rotation.x = -Math.PI / 2; w.position.set(-0.3, 0, s * 0.45); p.add(w);
    inner.add(p); return p;
  });
  inner.add(ab, th, hd);
  g.wings = wings; g.ab = ab; g.inner = inner;
  g.flap = (t, hz = 8, amp = 0.8) => { const a = Math.sin(t * Math.PI * 2 * hz) * amp; wings[0].rotation.x = a; wings[1].rotation.x = -a; };
  g.load = (k) => { ab.scale.set(1.45 + 0.25 * k, 0.9 + 0.2 * k, 0.9 + 0.2 * k); };
  return g;
}

// A simple flower: stem, centre and petals, facing +z.
export function makeFlower(parent, x, y, z, size = 0.3, petal = 0xff7aa8, rnd = Math.random) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, y + 0.1, 6), M.matte(0x3f9a55)); stem.position.y = -y / 2; g.add(stem);
  const cen = new THREE.Mesh(new THREE.SphereGeometry(size * 0.35, 10, 8), M.matte(0xffc93a)); cen.scale.z = 0.6; g.add(cen);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + rnd() * 0.3, p = new THREE.Mesh(new THREE.SphereGeometry(size * 0.38, 10, 8), M.matte(petal));
    p.scale.set(1, 1.6, 0.35); p.position.set(Math.cos(a) * size * 0.7, Math.sin(a) * size * 0.7, 0); p.rotation.z = a - Math.PI / 2; g.add(p);
  }
  g.rotation.y = (rnd() - 0.5) * 0.5;
  return g;
}

export const fmtN = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + ' million' : n >= 1e4 ? Math.round(n / 1e3) + ',000' : Math.round(n).toLocaleString('en-GB'));

// ---------------------------------------------------------------- layout (HoneyClear)
// Normal and wide reel: two chart boards to the right of the model. Narrow screens shrink them.
// Square and tall reels: only board A, above the model.
const SQV = { pos: [-0.4, 5.9, 15.5], target: [-0.4, 5.7, 0] };
export function layout(boards, stage, x = -0.4) {
  const r = inReel(), asp = stage.camera.aspect, wide = r && asp > 1.3, narrow = !r && stage.host.clientWidth < 560;
  boards.forEach((b, i) => {
    if (!b.home) b.home = b.mesh.position.clone();
    if (r && !wide) { b.mesh.visible = i === 0; b.mesh.position.set(x, 9.6, 0); b.mesh.scale.setScalar(1.1); }
    else if (narrow) { b.mesh.visible = true; b.mesh.position.set(5.9, 4.75 - i * 2.55, 0); b.mesh.scale.setScalar(0.82); }
    else { b.mesh.visible = true; b.mesh.position.copy(b.home); b.mesh.scale.setScalar(1); }
  });
  const v = wide ? REEL_VIEW : r ? SQV : null;
  if (v) { stage.controls.autoRotate = false; if (stage.home?.pos !== v.pos) stage.setView(v.pos, v.target, 0.01); }
}
