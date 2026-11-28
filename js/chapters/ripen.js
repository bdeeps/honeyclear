// Chapter 3: fanning the nectar from about 70% water to 17-18%, then capping the cell.
// Facts: nectar is often 60-80% water; ripe honey is 15-20% (blossom honey averages about 17%;
// Codex Alimentarius caps most honey at 20%). Bees cap cells once the honey has dried to about 17-18%,
// and beekeepers harvest from combs that are mostly capped. House bees fan their wings at the hive
// entrance and over the comb to move warm air through, and they pass droplets across their mouthparts.
// The drying pace below is a teaching model, not a measurement: water per kilogram of sugar falls
// exponentially toward 0.16 kg/kg with rate k = 0.25 + 0.10 × (fanners) per day.
import { THREE, M, COL, board, panelBg, title, axes, line, dot, dashH, wrap, rng, puffs, makeComb, makeBee, beeKit, clamp, lerp, smooth, fitNarrow, layout, ro, VIEW, BW, BH, B1, B2, hx } from '../honey.js';

const R_EQ = 0.16;
const waterAt = (s, d = s.days) => { const r0 = s.w0 / (100 - s.w0), k = 0.25 + 0.1 * s.fan, r = R_EQ + (r0 - R_EQ) * Math.exp(-k * d); return (r / (1 + r)) * 100; };
const kgRemoved = (w0) => 0.82 / (1 - w0 / 100) - 1;   // kg of water to remove per kg of honey (82% solids)
const NECTAR = new THREE.Color('#e6f0d4'), RIPE = new THREE.Color('#d98b0a');

export default {
  id: 'ripen',
  short: 'Fanning and capping',
  title: 'Drying the nectar into honey',
  subtitle: 'Nectar is about 70% water. Honey is about 17%. Bees fan it dry, then seal the cell.',
  view: VIEW,
  learn: `<p>Fresh nectar is thin: often <b>60 to 80% water</b>. Honey is <b>15 to 20%</b>, and the average is about 17%. For each kilogram of honey, the colony must drive off well over a kilogram of water.</p>
    <p>House bees do it in two ways. First they hold a droplet on their mouthparts and let it spread, again and again, which exposes a lot of surface. Then they spread nectar thinly in the cells, and <b>fan their wings</b>, hundreds of beats a second, so warm air streams through the comb and carries the moisture out of the door. On a good flow the hive hums at night with fanners.</p>
    <p>When the honey has dried to about <b>17 to 18% water</b>, the bees stop fanning and <b>cap the cell</b> with a lid of fresh white wax. The cap keeps the honey dry. Honey soaks up water from the air, so an uncapped comb in a damp spell may take on moisture again.</p>
    <p class="tip"><b>Try it:</b> set the fanners to zero and move the clock to six days. Then add fanners and watch the day count fall. Look for the cells that cap first.</p>
    <p>The drying times are a teaching model: real speed depends on the weather, the colony and the flow.</p>`,
  terms: [
    { t: 'Ripening', d: 'Drying nectar from about 70% water to about 17%, and finishing its chemistry.' },
    { t: 'Fanning', d: 'Bees beating their wings while standing still, to move air through the hive and dry the nectar.' },
    { t: 'Capping', d: 'Sealing a full cell of ripe honey with a thin lid of beeswax.' },
    { t: 'Moisture content', d: 'The share of honey that is water. Most honey is between 15 and 20%.' },
    { t: 'Nectar flow', d: 'A stretch of days when many plants are in flower and bees bring in a lot of nectar.' },
  ],
  defaults: { days: 0, fan: 10, w0: 70 },
  controls: [
    { key: 'days', type: 'range', label: 'Days since the nectar came in', min: 0, max: 6, step: 0.05, ends: ['today', '6 days'], fmt: (v) => v.toFixed(1) + ' d' },
    { key: 'fan', type: 'range', label: 'Fanners', min: 0, max: 20, step: 1, ends: ['none', 'a crowd'], fmt: (v) => v + ' bees' },
    { key: 'w0', type: 'range', label: 'Water in the nectar', min: 55, max: 85, step: 1, ends: ['rich', 'thin'], fmt: (v) => v + '%' },
  ],
  quiz: [
    { q: 'About how much water does ripe honey hold?', options: ['About 70%', 'About 17%', 'About 50%', 'None at all'], answer: 1, why: 'Ripe blossom honey is 15 to 20% water, about 17% on average. Nectar is much wetter.' },
    { q: 'Why do house bees fan their wings in the hive?', options: ['To cool the queen only', 'To move air through and carry moisture out', 'To make a sound for the dance', 'To dry their wings'], answer: 1, why: 'Moving warm air across thin layers of nectar speeds up evaporation.' },
    { q: 'What do bees seal a ripe honey cell with?', options: ['Propolis', 'A lid of fresh beeswax', 'Dried nectar', 'Pollen'], answer: 1, why: 'The cap is a thin lid of new wax. It keeps the honey dry for storage.' },
  ],
  reel: [
    { ms: 5000, caption: 'House bees fan their wings to dry the nectar from about 70% water down to 17%.', set: { fan: 12, w0: 70 }, anim: { days: [0, 2.2] }, spin: 0 },
    { ms: 4600, caption: 'Then each cell is capped with fresh wax to keep it dry.', set: { fan: 12, w0: 70 }, anim: { days: [2.2, 4] }, spin: 0 },
  ],

  build({ stage }) {
    const root = new THREE.Group(); stage.root.add(root);
    const rnd = rng(23), kit = beeKit();
    const comb = makeComb(root, { cols: 9, rows: 7, R: 0.34, depth: 0.42, x: -1.5, y: 3.5 });
    const jit = comb.cells.map(() => rnd());
    const plank = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.2), M.matte(0xb08a4a)); plank.position.set(-1.5, 0.9, 0.3); plank.receiveShadow = true; root.add(plank);
    const bees = Array.from({ length: 12 }, (_, i) => { const b = makeBee(kit, 0.34); b.position.set(-3.6 + i * 0.46, 1.2, 0.3 + (i % 2) * 0.1); b.rotation.y = Math.PI / 2; b.rotation.x = 0; root.add(b); return b; });
    const steam = puffs(root, 70, 0.05, hx(COL.water), rnd, { opacity: 0.7 });
    const lFan = stage.label('fanners', [-1.5, 1.8, 0.5], root, 'hot'), lCap = stage.label('', [1.2, 5.4, 0], root, 'hot'), lAir = stage.label('moisture leaves', [2.2, 5.6, 0.5], root);
    lFan.element.style.setProperty('--c', COL.amber); lCap.element.style.setProperty('--c', COL.wax);
    let S = { days: 0, fan: 10, w0: 70 }, key = '', T = 0;

    const bA = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'Water in the honey', 'per cent');
      const a = axes(g, w, h, { xMax: 6, yMin: 10, yMax: 85, xTicks: [0, 1, 2, 3, 4, 5, 6], yTicks: [20, 40, 60, 80], xFmt: (v) => v, yFmt: (v) => v + '%', xLabel: 'days', y1: 60 });
      g.fillStyle = 'rgba(92,225,169,.2)'; g.fillRect(a.x0, a.Y(18.5), a.x1 - a.x0, a.Y(16.5) - a.Y(18.5));
      dashH(g, a.x0, a.x1, a.Y(20), '20%: the usual legal limit');
      const pts = []; for (let d = 0; d <= 6.01; d += 0.1) pts.push([d, waterAt(S, d)]);
      line(g, pts, a.X, a.Y, COL.water, 5); dot(g, a.X(S.days), a.Y(waterAt(S)), COL.hot);
    }, B1);
    const bB = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'The cost of drying');
      const w1 = waterAt(S);
      g.font = 'bold 34px sans-serif'; g.fillStyle = w1 <= 18.5 ? COL.ok : COL.water; g.fillText(w1.toFixed(1) + '% water', 20, 92);
      g.font = '20px sans-serif'; g.fillStyle = 'rgba(255,255,255,.82)';
      let y = wrap(g, w1 <= 18.5 ? 'Dry enough. The bees are capping.' : w1 <= 20 ? 'Nearly there.' : 'Too wet to keep: it could ferment.', 20, 130, w - 40, 27);
      y = wrap(g, `Each kilogram of honey needs about ${kgRemoved(S.w0).toFixed(1)} kg of water driven out of the nectar it came from.`, 20, y + 14, w - 40, 27);
      g.font = '17px sans-serif'; g.fillStyle = 'rgba(255,255,255,.55)'; wrap(g, 'Wings beat over 200 times a second in flight. Drying times here are a teaching model.', 20, y + 18, w - 40, 23);
    }, B2);

    return {
      update(dt, s) {
        dt = Math.max(0, Math.min(dt, 0.05)); S = s; T += dt;
        const narrow = fitNarrow(stage, [lFan, lAir]); layout([bA, bB], stage, -0.4);
        const w = waterAt(s); let capped = 0;
        for (let i = 0; i < comb.n; i++) {
          const wi = w * (0.9 + 0.2 * jit[i]), k = clamp((60 - wi) / 45, 0, 1), cap = smooth(clamp((19.2 - wi) / 1.8, 0, 1));
          comb.set(i, 0.9, '#' + NECTAR.clone().lerp(RIPE, Math.pow(k, 0.8)).getHexString(), cap); if (cap > 0.95) capped++;
        }
        comb.done();
        const nb = Math.round((s.fan / 20) * 12);
        bees.forEach((b, i) => { b.visible = i < nb; b.flap(T * 1 + i * 0.13, 20, 0.9); b.position.y = 1.2 + Math.sin(T * 11 + i) * 0.01; b.position.z = 0.3 + (i % 2) * 0.1; });
        steam.step(dt, s.fan > 0 ? (w - 14) * s.fan * 0.022 : (w - 14) * 0.03, () => { const c = comb.cells[Math.floor(rnd() * comb.n)]; return [c.x - 1.5, c.y + 3.5, 0.5]; }, () => [0.4 + rnd() * 0.5, 0.5 + rnd() * 0.5, (rnd() - 0.2) * 0.3], 2.2);
        lFan.visible = !narrow && s.fan > 0; lAir.visible = !narrow && s.fan > 0 && w > 19;
        lCap.visible = !narrow && capped > 0; lCap.element.innerHTML = `<b>${Math.round((capped / comb.n) * 100)}%</b> of cells capped`;
        const kk = `${s.days}|${s.fan}|${s.w0}`; if (kk !== key) { key = kk; bA.redraw(); bB.redraw(); }
      },
      readout: (s) => { const w = waterAt(s); return ro(`<div class="big">${w.toFixed(1)}% water</div>
        <div class="row"><span>State</span><b style="color:${w <= 18.5 ? COL.ok : COL.water}">${w <= 18.5 ? 'ripe, capping' : w <= 20 ? 'nearly ripe' : 'still nectar'}</b></div>
        <div class="row"><span>Water to remove per kg honey</span><b>${kgRemoved(s.w0).toFixed(1)} kg</b></div>
        <small>Ripe honey is 15 to 20% water. Drying pace is a teaching model.</small>`); },
    };
  },
};
