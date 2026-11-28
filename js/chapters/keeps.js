// Chapter 5: why honey keeps for years.
// Facts: honey's water activity runs about 0.47 to 0.70 (means about 0.56 to 0.59); blossom honey pH is 3.3 to
// 4.6 (typical about 3.9), mostly from gluconic acid; glucose oxidase (from the bee's hypopharyngeal glands)
// turns glucose and oxygen into gluconic acid and hydrogen peroxide, mainly when honey is diluted.
// Lowest water activity at which growth is usually reported (food microbiology texts): most bacteria
// about 0.91, most yeasts about 0.88, most moulds about 0.80, sugar-tolerant (osmophilic) yeasts about
// 0.60 to 0.65. Fermentation is rare below about 17% water and a real risk above about 20% (Molan 1992).
// The curve from water % to water activity below is drawn through reported values and is illustrative:
// it is not a measurement. Bacteria are also held back by honey's acidity (most grow above about pH 4.3).
import { THREE, M, COL, board, panelBg, title, axes, line, dot, dashH, wrap, rng, clamp, lerp, smooth, fitNarrow, layout, ro, VIEW, BW, BH, B1, B2, TAU, hx } from '../honey.js';

const CURVE = [[10, 0.42], [12, 0.46], [14, 0.5], [17, 0.57], [20, 0.62], [25, 0.72], [30, 0.8], [40, 0.89], [50, 0.94]];
const aw = (w) => { for (let i = 1; i < CURVE.length; i++) if (w <= CURVE[i][0]) { const [a, b] = [CURVE[i - 1], CURVE[i]]; return lerp(a[1], b[1], (w - a[0]) / (b[0] - a[0])); } return 0.95; };
const BUGS = [
  { id: 'bact', n: 'Most bacteria', thr: 0.91, col: 0x6fe38a },
  { id: 'yeast', n: 'Most yeasts', thr: 0.88, col: 0xff8fb3 },
  { id: 'mould', n: 'Most moulds', thr: 0.8, col: 0x9cc7ff },
  { id: 'osmo', n: 'Sugar-loving yeasts', thr: 0.62, col: 0xffd24a },
];
const can = (b, s) => aw(s.water) > b.thr && (b.id !== 'bact' || s.ph > 4.3);

export default {
  id: 'keeps',
  short: 'Why it keeps',
  title: 'Honey that lasts for years',
  subtitle: 'Too dry, too sour and quietly antiseptic: three walls that few microbes can climb.',
  view: VIEW,
  learn: `<p>Honey can sit in a cupboard for years. Three things protect it.</p>
    <p><b>1. It is too dry for life.</b> Honey is 80% sugar and only about 17% water, but the sugar holds that water tight. What matters is <b>water activity</b>, the share of water free for a microbe to use. Honey's is about <b>0.5 to 0.65</b>. Most bacteria need over 0.9, yeasts and moulds over about 0.8 to 0.9. A microbe that lands in honey loses water to it by osmosis and shrivels.</p>
    <p><b>2. It is acid.</b> Honey's <b>pH is about 3.3 to 4.6</b> (typically near 3.9), as sour as some fruit juices, thanks to <b>gluconic acid</b> that bee enzymes make from glucose. Many bacteria stop growing in acid.</p>
    <p><b>3. It makes its own antiseptic.</b> The same enzyme, glucose oxidase, also makes small amounts of <b>hydrogen peroxide</b>. This switches on mostly when honey is diluted, as when it is spread on a wound or mixed with water.</p>
    <p>Add water and the walls fall. Above about 20% water, a few sugar-loving yeasts can wake up and <b>ferment</b> honey. That is why honey must be capped, and why a jar left open in a damp kitchen turns fizzy.</p>
    <p class="tip"><b>Try it:</b> raise the water above 20%, then past 30%. See which microbes wake up first. Then drop the pH of a wet honey.</p>
    <p>The curve of water against water activity is drawn through reported values; honeys vary.</p>`,
  terms: [
    { t: 'Water activity', d: 'A measure from 0 to 1 of how much water is free for microbes. Pure water is 1.0; honey is about 0.5 to 0.65.' },
    { t: 'Osmosis', d: 'Water moving through a cell wall toward the stronger sugar solution. In honey it pulls water out of microbes.' },
    { t: 'Gluconic acid', d: 'The main acid of honey, made from glucose by an enzyme from the bees.' },
    { t: 'Glucose oxidase', d: 'A bee enzyme that turns glucose into gluconic acid and hydrogen peroxide.' },
    { t: 'Fermentation', d: 'Yeasts turning sugar into alcohol and carbon dioxide. It can happen in honey that is too wet.' },
  ],
  defaults: { water: 17, ph: 3.9 },
  controls: [
    { key: 'water', type: 'range', label: 'Water in the honey', min: 12, max: 45, step: 0.5, ends: ['dry', 'watery'], fmt: (v) => v + '%' },
    { key: 'ph', type: 'range', label: 'pH (lower is more acid)', min: 3, max: 7, step: 0.1, ends: ['acid', 'neutral'], fmt: (v) => v.toFixed(1) },
  ],
  quiz: [
    { q: 'Why can honey be 17% water and still not spoil?', options: ['It is boiled by the bees', 'The sugar holds the water so little is free for microbes (low water activity)', 'Honey has no water', 'The wax absorbs it'], answer: 1, why: 'Water activity is about 0.5 to 0.65, far below what most bacteria, yeasts and moulds need.' },
    { q: 'What makes honey acid?', options: ['Citric acid from lemons', 'Gluconic acid made from glucose by a bee enzyme', 'Wax', 'Vinegar'], answer: 1, why: 'Glucose oxidase turns glucose into gluconic acid, which sets honey at about pH 3.3 to 4.6.' },
    { q: 'When do sugar-loving yeasts start to ferment honey?', options: ['Below 14% water', 'Above about 20% water', 'Never', 'Only in the cold'], answer: 1, why: 'Above about 20% water, honey\'s water activity rises enough for osmophilic yeasts to grow.' },
  ],
  reel: [{ ms: 5400, caption: 'Honey is so dry and sour that most microbes cannot live in it. Add water and they wake up.', set: { ph: 3.9 }, anim: { water: [17, 38] }, spin: 0 }],

  build({ stage }) {
    const root = new THREE.Group(); stage.root.add(root);
    const rnd = rng(5);
    const slabM = new THREE.MeshStandardMaterial({ color: 0xd98b0a, roughness: 0.15, emissive: 0x5a3000, emissiveIntensity: 0.3, transparent: true, opacity: 0.95 });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.5, 2.6), slabM); slab.position.set(-1.3, 0.25, 0); slab.castShadow = slab.receiveShadow = true; root.add(slab);
    const geoms = { bact: new THREE.CapsuleGeometry(0.07, 0.2, 4, 8), yeast: new THREE.SphereGeometry(0.13, 12, 10), mould: new THREE.IcosahedronGeometry(0.13, 1), osmo: new THREE.SphereGeometry(0.1, 12, 10) };
    const clusters = BUGS.map((b, bi) => {
      const g = new THREE.Group(); g.position.set(-3.5 + bi * 1.9, 0.5, 0); root.add(g);
      const mat = new THREE.MeshStandardMaterial({ color: b.col, roughness: 0.5 });
      const items = Array.from({ length: 9 }, (_, i) => {
        const m = new THREE.Mesh(geoms[b.id], mat); m.castShadow = true;
        const a = (i / 9) * TAU + rnd(), r = 0.25 + rnd() * 0.5; m.userData = { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.9, rot: rnd() * 3, ph: rnd() * 6 };
        m.position.set(m.userData.x, 0.14, m.userData.z); g.add(m); return m;
      });
      const l = stage.label('', [g.position.x, 2.2, 0], root, 'hot'); return { g, mat, items, l, b };
    });
    let S = { water: 17, ph: 3.9 }, key = '', T = 0;
    const bA = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'Water activity', 'against water in honey');
      const a = axes(g, w, h, { xMin: 12, xMax: 45, yMin: 0.4, yMax: 1, xTicks: [15, 20, 25, 30, 35, 40, 45], yTicks: [0.5, 0.6, 0.7, 0.8, 0.9], xFmt: (v) => v + '%', yFmt: (v) => v.toFixed(1), xLabel: 'water', y1: 60 });
      BUGS.forEach((b) => { dashH(g, a.x0, a.x1, a.Y(b.thr), ''); g.font = '14px sans-serif'; g.fillStyle = '#' + b.col.toString(16).padStart(6, '0'); g.fillText(b.n + ' ' + b.thr, a.x1 - g.measureText(b.n + ' ' + b.thr).width - 4, a.Y(b.thr) - 5); });
      const pts = []; for (let v = 12; v <= 45; v += 1) pts.push([v, aw(v)]);
      line(g, pts, a.X, a.Y, COL.amber, 5); dot(g, a.X(S.water), a.Y(aw(S.water)), COL.hot);
    }, B1);
    const bB = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'Three walls');
      g.font = 'bold 21px sans-serif'; g.fillStyle = COL.water; g.fillText('Dry: water activity 0.5 to 0.65', 20, 78);
      g.fillStyle = COL.heat; g.fillText('Sour: pH 3.3 to 4.6, gluconic acid', 20, 160);
      g.fillStyle = COL.leaf; g.fillText('Antiseptic: hydrogen peroxide', 20, 242);
      g.font = '17px sans-serif'; g.fillStyle = 'rgba(255,255,255,.7)';
      wrap(g, 'Microbes lose water to the sugar and shrivel.', 20, 104, w - 40, 22); wrap(g, 'Many bacteria stop above about pH 4.3.', 20, 186, w - 40, 22); wrap(g, 'Made by bee enzymes when honey is diluted.', 20, 268, w - 40, 22);
      g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '15px sans-serif'; wrap(g, 'Thresholds are typical figures from food microbiology; honeys vary.', 20, 328, w - 40, 20);
    }, B2);

    return {
      update(dt, s) {
        dt = Math.max(0, Math.min(dt, 0.05)); S = s; T += dt;
        const narrow = fitNarrow(stage, clusters.map((c) => c.l)); layout([bA, bB], stage, -0.4);
        slabM.color.set('#' + new THREE.Color(0xd98b0a).lerp(new THREE.Color(0xf4d88a), clamp((s.water - 17) / 28, 0, 1)).getHexString());
        clusters.forEach((c) => {
          const ok = can(c.b, s);
          c.items.forEach((m, i) => {
            const u = m.userData, sc = ok ? 1.15 + 0.2 * Math.sin(T * 3 + u.ph) : 0.5;
            m.scale.setScalar(sc); m.position.set(u.x * (ok ? 1 + 0.2 * Math.sin(T + u.ph) : 0.85), 0.12 + (ok ? 0.04 * Math.sin(T * 2 + u.ph) : 0), u.z); m.rotation.set(0, u.rot + T * (ok ? 0.5 : 0), c.b.id === 'bact' ? Math.PI / 2 : 0);
          });
          c.mat.color.set(ok ? c.b.col : 0x6b6f78); c.mat.emissive.set(ok ? c.b.col : 0x000000); c.mat.emissiveIntensity = ok ? 0.25 : 0;
          c.l.element.style.setProperty('--c', ok ? '#' + c.b.col.toString(16).padStart(6, '0') : '#8a8f9c');
          c.l.element.innerHTML = `${c.b.n}<br><b>${ok ? 'growing' : 'shrivelled'}</b>`;
          c.l.visible = !narrow;
        });
        const kk = `${s.water}|${s.ph}`; if (kk !== key) { key = kk; bA.redraw(); }
        if (!bB.done) { bB.redraw(); bB.done = true; }
      },
      readout: (s) => { const a = aw(s.water), grow = BUGS.filter((b) => can(b, s)).length; return ro(`<div class="big">Water activity ${a.toFixed(2)}</div>
        <div class="row"><span>Water</span><b>${s.water}%</b></div>
        <div class="row"><span>pH</span><b>${s.ph.toFixed(1)}</b></div>
        <div class="row"><span>Microbe groups that can grow</span><b style="color:${grow ? COL.bad : COL.ok}">${grow} of 4</b></div>
        <small>${s.water > 20 ? 'Too wet to store: sugar-loving yeasts can ferment it.' : 'Ripe honey is usually 15 to 20% water.'} The water-to-activity curve is drawn through reported values; honeys vary.</small>`); },
    };
  },
};
