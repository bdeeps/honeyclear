// Chapter 1: foraging and the nectar load.
// Figures (ranges, not constants): a forager's honey stomach (crop) holds about 40 mg of nectar on
// a typical trip and up to about 70 mg when full (a worker weighs about 100 mg); Winston (1987) is
// the usual source, and one parameter table lists 32.5 mg as the maximum. Nectar is 5 to 75% sugar,
// most of it 20 to 50%. Ripe honey is about 80% sugars (fructose 38 + glucose 31 + others; Honey
// composition tables). Nectar per flower runs from about 0.05 mg (a clover floret) to several mg.
// Trips and flowers per kilogram follow from sugar arithmetic: nectar needed = 0.8 kg sugar ÷ the
// sugar fraction. The model ignores the nectar the colony burns for its own energy, so real
// figures are higher. "About half a gram of honey in a forager's whole life" is a popular figure
// (about 1/12 teaspoon) that was not checked at a primary source.
import { THREE, M, COL, board, panelBg, title, axes, line, dot, wrap, rng, clamp, lerp, smooth, makeBee, beeKit, makeFlower, fmtN, fitNarrow, layout, ro, VIEW, BW, BH, B1, B2, TAU } from '../honey.js';

const need = (sugar) => 0.8 / (sugar / 100);                       // kg nectar per kg honey
const trips = (sugar, load) => (need(sugar) * 1e6) / load;          // load in mg
const flowersN = (sugar, per) => (need(sugar) * 1e6) / per;         // per flower in mg

export default {
  id: 'forage',
  short: 'The nectar load',
  title: 'A kilogram of honey is a very long way',
  subtitle: 'Each forager carries a drop of nectar home. Honey is millions of flowers, added up.',
  view: VIEW,
  learn: `<p>A forager leaves the hive empty and comes back with <b>nectar</b> in her <b>honey stomach</b> (the crop), a stretchy pouch ahead of her real stomach. On a typical trip it holds about <b>40 mg</b> of nectar and, when full, up to about <b>70 mg</b>. She weighs only about 100 mg herself.</p>
    <p>Nectar is mostly water. Its sugar share runs from 5 to 75%, and 20 to 50% is common. Honey is about 80% sugar. So to make <b>1 kg of honey</b>, the colony must bring in around <b>2 to 4 kg of nectar</b>, then drive off the extra water (chapter 3).</p>
    <p>Divide that nectar by the load of one trip and you get the number of <b>trips</b>: tens of thousands. Divide by what one flower holds and you get the number of <b>flowers</b>: millions. Clover florets hold almost nothing, so a bee must visit hundreds on one trip. A rich flower may fill her up after a few dozen.</p>
    <p class="tip"><b>Try it:</b> lower the sugar in the nectar to 15%, then raise it to 50%. Then make the flowers stingy. Watch the trip count and the flower count.</p>
    <p>These are sugar sums. Real colonies burn part of the nectar for their own energy, so the true count is higher.</p>`,
  terms: [
    { t: 'Nectar', d: 'The sugary liquid flowers make to pay pollinators. Mostly water, with sucrose, glucose and fructose.' },
    { t: 'Honey stomach (crop)', d: 'A pouch where a forager carries nectar home. It is separate from her digestive stomach.' },
    { t: 'Forager', d: 'A worker bee in the last weeks of her life, old enough to fly out and collect.' },
    { t: 'Sugar concentration', d: 'The share of nectar that is sugar, by weight. It varies by flower and time of day.' },
  ],
  defaults: { sugar: 30, load: 40, per: 1 },
  controls: [
    { key: 'sugar', type: 'range', label: 'Sugar in the nectar', min: 12, max: 60, step: 1, ends: ['thin', 'rich'], fmt: (v) => v + '%' },
    { key: 'load', type: 'range', label: 'Nectar in the honey stomach', min: 30, max: 70, step: 1, ends: ['partly full', 'full'], fmt: (v) => v + ' mg' },
    { key: 'per', type: 'log', label: 'Nectar in one flower', min: 0.1, max: 5, ends: ['clover floret', 'rich bloom'], fmt: (v) => (v < 1 ? v.toFixed(2) : v.toFixed(1)) + ' mg' },
  ],
  quiz: [
    { q: 'Honey is about 80% sugar and nectar is often about 30% sugar. Roughly how much nectar goes into 1 kg of honey?', options: ['About 1 kg', 'About 2 to 4 kg', 'About 100 kg', 'About 0.1 kg'], answer: 1, why: '0.8 kg of sugar ÷ 0.3 is about 2.7 kg of nectar. Thinner nectar needs more.' },
    { q: 'Why does a bee visit hundreds of clover florets on one trip, but fewer rich flowers?', options: ['Clover is heavier', 'Each floret holds so little nectar that it takes many to fill her stomach', 'Clover is further away', 'Bees prefer small flowers'], answer: 1, why: 'The load is fixed by the size of her crop. Flowers per trip is load ÷ nectar per flower.' },
    { q: 'What is the honey stomach?', options: ['Where honey is digested', 'A pouch that carries nectar home', 'A wax gland', 'The sting sac'], answer: 1, why: 'The crop is a stretchy storage pouch. Little of the nectar is digested, so most reaches the hive.' },
  ],
  reel: [{ ms: 5600, caption: 'One kilogram of honey takes tens of thousands of trips and millions of flowers.', anim: { sugar: [45, 18] }, spin: 0 }],

  build({ stage }) {
    const root = new THREE.Group(); stage.root.add(root);
    const rnd = rng(7), kit = beeKit();
    // the hive and the flower patch
    const hive = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 1.5), M.matte(0xd8b074)); hive.position.set(-3.6, 0.75, 0); hive.castShadow = true;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 1.7), M.matte(0x8c8f96)); lid.position.set(-3.6, 1.57, 0);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.05), M.matte(0x20150c)); door.position.set(-3.6, 0.2, 0.76);
    root.add(hive, lid, door);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(7, 48), M.matte(0x2c4a2f)); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0.01, 0); ground.receiveShadow = true; root.add(ground);
    const flowers = [];
    for (let i = 0; i < 16; i++) {
      const x = 0.2 + rnd() * 3.0, z = (rnd() - 0.5) * 2.6, y = 0.7 + rnd() * 0.7;
      const pc = [0xff7aa8, 0xc49bff, 0xffffff, 0xffd24a][i % 4];
      flowers.push({ g: makeFlower(root, x, y, z, 0.26 + rnd() * 0.12, pc, rnd), x, y, z });
    }
    const bees = Array.from({ length: 6 }, (_, i) => ({ b: makeBee(kit, 0.34), f: flowers[(i * 3) % flowers.length], ph: i / 6 })); bees.forEach((q) => root.add(q.b));
    const lHive = stage.label('the hive', [-3.6, 2.1, 0], root), lTrip = stage.label('', [2.2, 2.6, 0], root, 'hot');
    let S = { sugar: 30, load: 40, per: 1 }, key = '', T = 0;

    const bA = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'Trips for 1 kg of honey', 'thousands');
      const a = axes(g, w, h, { xMin: 10, xMax: 60, yMax: 160, xTicks: [10, 20, 30, 40, 50, 60], yTicks: [0, 40, 80, 120, 160], xFmt: (v) => v + '%', yFmt: (v) => v, xLabel: 'sugar in nectar', y1: 60 });
      g.fillStyle = 'rgba(255,184,48,.22)'; g.beginPath();
      const pts = []; for (let c = 12; c <= 60; c += 2) pts.push(c);
      pts.forEach((c, i) => { const [x, y] = [a.X(c), a.Y(Math.min(160, trips(c, 30) / 1000))]; i ? g.lineTo(x, y) : g.moveTo(x, y); });
      [...pts].reverse().forEach((c) => g.lineTo(a.X(c), a.Y(Math.min(160, trips(c, 70) / 1000))));
      g.closePath(); g.fill();
      line(g, pts.map((c) => [c, Math.min(160, trips(c, S.load) / 1000)]), a.X, a.Y, COL.amber, 5);
      dot(g, a.X(S.sugar), a.Y(Math.min(160, trips(S.sugar, S.load) / 1000)), COL.hot);
      g.font = '16px sans-serif'; g.fillStyle = 'rgba(255,255,255,.65)'; g.fillText('shaded: loads of 30 to 70 mg', a.x0 + 14, a.y1 + 24);
    }, B1);
    const bB = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'Per kilogram of honey');
      const n = need(S.sugar), tr = trips(S.sugar, S.load), fl = flowersN(S.sugar, S.per);
      g.font = 'bold 30px sans-serif'; g.fillStyle = COL.amber; g.fillText(n.toFixed(1) + ' kg of nectar', 20, 90);
      g.fillStyle = COL.leaf; g.fillText(fmtN(Math.round(tr / 100) * 100) + ' trips', 20, 140);
      g.fillStyle = COL.fru; g.fillText(fmtN(fl) + ' flowers', 20, 190);
      g.font = '18px sans-serif'; g.fillStyle = 'rgba(255,255,255,.75)';
      wrap(g, `At ${S.sugar}% sugar and ${S.load} mg a trip. One trip visits about ${Math.max(1, Math.round(S.load / S.per))} flowers.`, 20, 235, w - 40, 26);
      g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '16px sans-serif'; wrap(g, 'Sugar arithmetic only. The colony also burns nectar for its own energy.', 20, 310, w - 40, 22);
    }, B2);

    return {
      update(dt, s) {
        dt = Math.max(0, Math.min(dt, 0.05)); S = s; T += dt;
        fitNarrow(stage, [lHive]); layout([bA, bB], stage, -0.4);
        const full = clamp(s.load / 70, 0.3, 1), perTrip = Math.max(1, Math.round(s.load / s.per));
        bees.forEach((q, i) => {
          const u = (T / 6 + q.ph) % 1, f = q.f, a = [-3.1, 0.35, 0.8], b = [f.x, f.y, f.z + 0.2];
          let k, loaded;
          if (u < 0.33) { k = smooth(u / 0.33); loaded = 0; } else if (u < 0.5) { k = 1; loaded = (u - 0.33) / 0.17; } else if (u < 0.83) { k = 1 - smooth((u - 0.5) / 0.33); loaded = 1; } else { k = 0; loaded = 1 - (u - 0.83) / 0.17; }
          const p = [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * 0.9 + Math.sin(T * 7 + i) * 0.03, lerp(a[2], b[2], k)];
          const moving = u < 0.33 ? 1 : u > 0.5 && u < 0.83 ? -1 : 0;
          q.b.position.set(...p); q.b.rotation.y = moving < 0 ? Math.PI : 0; q.b.rotation.z = moving ? 0.15 : 0.5;
          q.b.flap(T + i, 14); q.b.load(clamp(loaded, 0, 1) * full); q.b.ab.material.emissiveIntensity = clamp(loaded, 0, 1) * 0.5;
        });
        lTrip.element.innerHTML = `one trip: about <b>${perTrip}</b> flower${perTrip === 1 ? '' : 's'}`; lTrip.element.style.setProperty('--c', COL.fru); lTrip.visible = !inReelSafe();
        const kk = `${s.sugar}|${s.load}|${s.per}`; if (kk !== key) { key = kk; bA.redraw(); bB.redraw(); }
      },
      readout: (s) => ro(`<div class="big">${need(s.sugar).toFixed(1)} kg of nectar</div>
        <div class="row"><span>Foraging trips</span><b>${fmtN(Math.round(trips(s.sugar, s.load) / 100) * 100)}</b></div>
        <div class="row"><span>Flowers visited</span><b style="color:${COL.fru}">${fmtN(flowersN(s.sugar, s.per))}</b></div>
        <div class="row"><span>Flowers per trip</span><b>${Math.max(1, Math.round(s.load / s.per))}</b></div>
        <small>For 1 kg of honey at 80% sugar. A sugar sum: it leaves out the nectar the colony eats.</small>`),
    };
  },
};
const inReelSafe = () => document.body.classList.contains('gb-reel');
