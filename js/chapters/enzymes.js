// Chapter 2: invertase splits sucrose into glucose and fructose.
// Facts: sucrose + water → glucose + fructose (hydrolysis, 342 + 18 → 180 + 180 g/mol). Honeybees
// add invertase (EC 3.2.1.26, from the hypopharyngeal glands) to nectar. Blossom honey averages
// about 38 g fructose and 31 g glucose per 100 g, with sucrose near 1 g (standards cap it at 5 g).
// The pace is a teaching choice: a time constant of 8 hours, so about 99% is split by 36 h. Real rates
// depend on nectar, enzyme dose and temperature (the brood nest runs near 34 to 35 °C).
// Nectar sugars are sucrose-rich, mixed or hexose-rich depending on the plant (Baker and Baker, 1983).
import { THREE, M, COL, board, panelBg, title, wrap, rng, bits, clamp, lerp, smooth, fitNarrow, layout, ro, VIEW, BW, BH, B1, B2, TAU, hx } from '../honey.js';

const TAU_H = 8;
const SHARE = { sucrose: 0.9, mixed: 0.5, hexose: 0.1 };
const split = (s) => (s.enzyme ? 1 - Math.exp(-s.hours / TAU_H) : 1 - Math.exp(-s.hours / 4000));   // without the enzyme almost nothing happens
const mix = (s) => {   // grams per 100 g of sugar
  const sh = SHARE[s.nectar], f = split(s), s0 = sh * 100, hex0 = (1 - sh) * 100;
  const gl = hex0 / 2 + (f * s0 * 180) / 342, fr = hex0 / 2 + (f * s0 * 180) / 342, su = (1 - f) * s0, tot = gl + fr + su;
  return { su: (su / tot) * 100, gl: (gl / tot) * 100, fr: (fr / tot) * 100 };
};

export default {
  id: 'enzymes',
  short: 'Invertase',
  title: 'Cutting sucrose in two',
  subtitle: 'Bees add an enzyme to the nectar. Table sugar turns into the two sugars of honey.',
  view: VIEW,
  learn: `<p>Most nectar is rich in <b>sucrose</b>, the sugar of sugar cane and beet. It is one glucose and one fructose joined by a bond. Honey holds almost none. In honey the two halves are free: about <b>38 g of fructose and 31 g of glucose</b> in every 100 g, on average.</p>
    <p>The change is chemistry the bees start. Glands in the head of a worker make an enzyme, <b>invertase</b>. She mixes it into the nectar as she carries it and as house bees pass it from mouth to mouth. The enzyme grabs a sucrose molecule, a water molecule slips into the bond, and it snaps: <b>sucrose + water → glucose + fructose</b>. The enzyme is not used up, so a little goes a long way.</p>
    <p>Why bother? Free glucose and fructose are sweeter, and the mix stays dissolved at a much higher sugar level than sucrose would. That is how the bees can pack 80% sugar into a cell without it turning into crystals. It also changes the water story in chapter 3.</p>
    <p class="tip"><b>Try it:</b> slide the clock forward with the enzyme on, then switch it off. Sucrose on its own is stable, so without invertase almost nothing happens.</p>
    <p>The time scale here is a teaching choice, not a measurement.</p>`,
  terms: [
    { t: 'Sucrose', d: 'A sugar made of one glucose and one fructose joined together. Table sugar.' },
    { t: 'Invertase', d: 'The enzyme that splits sucrose into glucose and fructose. Bees make it in glands in the head.' },
    { t: 'Enzyme', d: 'A protein that speeds up one chemical reaction and is not used up.' },
    { t: 'Hydrolysis', d: 'Splitting a molecule by adding water across a bond.' },
    { t: 'Invert sugar', d: 'The 50:50 mix of glucose and fructose that results. Honey is mostly this.' },
  ],
  defaults: { hours: 0, enzyme: true, nectar: 'sucrose' },
  controls: [
    { key: 'hours', type: 'range', label: 'Time since collection', min: 0, max: 48, step: 0.5, ends: ['fresh nectar', '2 days'], fmt: (v) => (v < 1 ? 'fresh' : v + ' h') },
    { key: 'enzyme', type: 'toggle', label: 'Bees add invertase' },
    { key: 'nectar', type: 'seg', label: 'Nectar from', options: [{ v: 'sucrose', label: 'Sucrose-rich' }, { v: 'mixed', label: 'Mixed' }, { v: 'hexose', label: 'Hexose-rich' }] },
  ],
  quiz: [
    { q: 'What does invertase do to sucrose?', options: ['Burns it', 'Splits it into glucose and fructose using a water molecule', 'Joins it into starch', 'Turns it into wax'], answer: 1, why: 'It breaks the bond between the two halves by adding water: a hydrolysis.' },
    { q: 'Where does a bee make invertase?', options: ['Wing muscles', 'Glands in her head', 'Her sting', 'Her legs'], answer: 1, why: 'The hypopharyngeal glands make it, and she mixes it into the nectar.' },
    { q: 'Is the enzyme used up when it splits a sucrose molecule?', options: ['Yes, one enzyme per molecule', 'No, it is released and works again', 'It turns into glucose', 'It evaporates'], answer: 1, why: 'Enzymes are catalysts. One can split many thousands of sucrose molecules.' },
  ],
  reel: [{ ms: 5600, caption: 'Bees add an enzyme that snaps sucrose into glucose and fructose.', set: { enzyme: true, nectar: 'sucrose' }, anim: { hours: [0, 36] }, spin: 0 }],

  build({ stage }) {
    const root = new THREE.Group(); stage.root.add(root);
    const rnd = rng(11), N = 48, jar = new THREE.Group(); root.add(jar);
    const home = [], dir = [], rank = [];
    for (let i = 0; i < N; i++) {
      const c = i % 8, r = Math.floor(i / 8);
      home.push([-3.1 + c * 0.78 + (rnd() - 0.5) * 0.3, 1.0 + r * 0.68 + (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 1.4]);
      const a = rnd() * TAU, b = (rnd() - 0.5) * 2; dir.push([Math.cos(a) * Math.sqrt(1 - b * b), b, Math.sin(a) * Math.sqrt(1 - b * b)]);
    }
    const order = [...Array(N).keys()].sort(() => rnd() - 0.5); order.forEach((id, k) => { rank[id] = k; });
    const G = bits(N, new THREE.SphereGeometry(0.17, 16, 12), { lit: true, color: hx(COL.glu) }), F = bits(N, new THREE.SphereGeometry(0.15, 16, 12), { lit: true, color: hx(COL.fru) });
    const W = bits(N, new THREE.SphereGeometry(0.07, 8, 6), { color: hx(COL.water) });
    jar.add(G, F, W);
    const enz = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 2), new THREE.MeshStandardMaterial({ color: 0x7ee0b5, roughness: 0.4, transparent: true, opacity: 0.55 }));
      const cleft = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), M.matte(0x0d1a14)); cleft.position.set(0.3, 0, 0.12); m.add(cleft); root.add(m); return m;
    });
    const lg = stage.label('glucose', [-3.7, 0.4, 0], root, 'hot'), lf = stage.label('fructose', [-2.2, 0.4, 0], root, 'hot'), le = stage.label('invertase', [0, 0, 0], root, 'hot');
    lg.element.style.setProperty('--c', COL.glu); lf.element.style.setProperty('--c', COL.fru); le.element.style.setProperty('--c', COL.leaf);
    let S = { hours: 0, enzyme: true, nectar: 'sucrose' }, key = '', T = 0;

    const bA = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'The sugars in the jar', 'share of sugar');
      const m = mix(S), rows = [['Now', m, S.nectar], ['Ripe honey', { su: 1.3, gl: 38.8, fr: 47.4 }, 'h']];
      // honey: 38.2 fructose, 31.3 glucose, 1 sucrose per 100 g, other sugars (maltose and more) shown as grey
      const honey = { fr: 38.2, gl: 31.3, su: 1.0, ot: 9.5 }, totH = 80;
      const draw = (y, lab, parts) => {
        g.font = 'bold 19px sans-serif'; g.fillStyle = COL.text; g.fillText(lab, 20, y + 24);
        let x = 150; const tot = parts.reduce((a, p) => a + p[1], 0);
        parts.forEach(([nm, v, c]) => { const wd = (v / tot) * (w - 170); g.fillStyle = c; g.fillRect(x, y, wd, 40); if (wd > 54) { g.fillStyle = '#111'; g.font = 'bold 16px sans-serif'; g.fillText(Math.round((v / tot) * 100) + '%', x + 8, y + 26); } x += wd; });
      };
      draw(70, 'Now', [['sucrose', m.su, '#f4efe4'], ['glucose', m.gl, COL.glu], ['fructose', m.fr, COL.fru]]);
      draw(150, 'Honey', [['sucrose', honey.su, '#f4efe4'], ['glucose', honey.gl, COL.glu], ['fructose', honey.fr, COL.fru], ['other', honey.ot, '#8a8f9c']]);
      g.font = '17px sans-serif'; let x = 24;
      [['sucrose', '#f4efe4'], ['glucose', COL.glu], ['fructose', COL.fru], ['other sugars', '#8a8f9c']].forEach(([n, c]) => { g.fillStyle = c; g.fillRect(x, 222, 18, 18); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText(n, x + 26, 238); x += g.measureText(n).width + 56; });
      g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '16px sans-serif'; wrap(g, 'Honey row: blossom honey averages, in grams per 100 g of honey. Sucrose is capped at 5 g in standards.', 20, 280, w - 40, 22);
    }, B1);
    const bB = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'The reaction');
      g.font = 'bold 30px sans-serif'; g.fillStyle = COL.text; g.fillText('sucrose + water', 20, 90);
      g.fillStyle = COL.leaf; g.font = '20px sans-serif'; g.fillText('invertase', 20, 126); g.font = 'bold 30px sans-serif'; g.fillStyle = COL.text;
      g.fillText('→ glucose + fructose', 20, 168);
      g.font = '19px sans-serif'; g.fillStyle = 'rgba(255,255,255,.8)';
      wrap(g, 'C₁₂H₂₂O₁₁ + H₂O → C₆H₁₂O₆ + C₆H₁₂O₆. One water molecule is used for each sucrose that is split. The enzyme comes out unchanged and moves on to the next one.', 20, 214, w - 40, 27);
    }, B2);

    return {
      update(dt, s) {
        dt = Math.max(0, Math.min(dt, 0.05)); S = s; T += dt;
        const narrow = fitNarrow(stage, [lg, lf, le]); layout([bA, bB], stage, -0.4);
        const f = split(s), sh = SHARE[s.nectar], nS = Math.round(N * sh);
        // order[] ranks the pairs. The first nS in rank are sucrose, the rest start already as free sugars.
        let rs = 0;
        for (let i = 0; i < N; i++) {
          const r = rank[i], suc = r < nS, q = suc ? smooth(clamp((f * nS - r) * 1.0 + 0.5, 0, 1)) : 1;
          const h = home[i], d = dir[i], wob = Math.sin(T * 1.7 + i) * 0.04, sp = q * 0.42;
          const a = [h[0] - 0.13 - d[0] * sp + wob, h[1] - d[1] * sp * 0.8 + wob, h[2] - d[2] * sp], b = [h[0] + 0.12 + d[0] * sp - wob, h[1] + d[1] * sp * 0.8, h[2] + d[2] * sp];
          G.place(i, ...a, 1); F.place(i, ...b, 1);
          const wv = suc && q > 0.02 && q < 0.98 ? 1 : 0; W.place(i, h[0], h[1] + 0.22, h[2], wv ? 1 : 0.0001);
          if (suc && q < 0.5) rs++;
        }
        G.done(); F.done(); W.done();
        enz.forEach((e, j) => {
          const pairs = order.slice(0).filter((id) => rank[id] < nS), idx = Math.min(pairs.length - 1, Math.floor(f * nS) + j * 2), id = pairs[idx], on = s.enzyme && f < 0.985 && id !== undefined;
          e.visible = on; if (on) { const h = home[id]; e.position.set(h[0] + 0.1, h[1] + 0.38 + Math.sin(T * 2 + j) * 0.05, h[2] + 0.2); e.rotation.y = T * 0.8 + j; }
        });
        const e0 = enz[0]; le.visible = !narrow && e0.visible; if (e0.visible) le.position.set(e0.position.x, e0.position.y + 0.8, e0.position.z);
        lg.visible = lf.visible = !narrow;
        const kk = `${s.hours}|${s.enzyme}|${s.nectar}`; if (kk !== key) { key = kk; bA.redraw(); }
        if (!bB.done) { bB.redraw(); bB.done = true; }
      },
      readout: (s) => { const m = mix(s); return ro(`<div class="big">${Math.round(split(s) * 100)}% split</div>
        <div class="row"><span>Sucrose left</span><b>${m.su.toFixed(0)}% of the sugar</b></div>
        <div class="row"><span>Glucose</span><b style="color:${COL.glu}">${m.gl.toFixed(0)}%</b></div>
        <div class="row"><span>Fructose</span><b style="color:${COL.fru}">${m.fr.toFixed(0)}%</b></div>
        <small>Time scale is a teaching choice (8 hour time constant). Ripe honey keeps about 1 g of sucrose per 100 g.</small>`); },
    };
  },
};
