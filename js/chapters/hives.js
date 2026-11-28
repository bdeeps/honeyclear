// Chapter 7: from the skep to the frame hive.
// Facts: a relief from the sun temple of Nyuserre at Abu Gorab (Egypt, 5th dynasty, about 2450 to
// 2400 BCE) is the earliest known picture of beekeeping. Until the 1800s most European keepers used straw
// skeps and harvested by cutting out the comb, often killing the colony. Johann Dzierzon (grooved hives, 1848),
// then L. L. Langstroth (the "bee space", found in 1851 and patented on 5 October 1852) made hives with
// movable frames. The bee space is about 6 to 9 mm (1/4 to 3/8 inch): narrower gaps are glued shut with
// propolis, wider ones filled with comb. Langstroth's patent gave 3/8 inch as the upper limit.
import { THREE, M, COL, board, panelBg, title, wrap, rng, clamp, lerp, smooth, fitNarrow, layout, ro, VIEW, BW, BH, B1, B2, TAU } from '../honey.js';

const state = (g) => (g < 6 ? 'glued' : g > 9 ? 'comb' : 'free');
const MM = 0.04, FW = 0.32, NOM = 0.3;

export default {
  id: 'hives',
  short: 'Hives through history',
  title: 'From the skep to the frame hive',
  subtitle: 'For four thousand years, honey meant wrecking the home. A gap of 9 mm changed that.',
  view: VIEW,
  learn: `<p>People have robbed wild bees for far longer than they have kept them. A rock painting in Spain's Valencia region shows a figure on ropes taking honey from a nest. The earliest picture of <b>beekeeping</b> is a stone relief from the sun temple of King Nyuserre at Abu Gorab in Egypt, about <b>2400 BCE</b>. It shows keepers smoking hives and filling jars.</p>
    <p>For most of history a hive was a basket or clay pipe, like the straw <b>skep</b> on the left. The bees built their comb any way they liked, and the only way to get the honey was to cut it out. Keepers often killed the colony with smoke to do it.</p>
    <p>In the 1800s, keepers found how to get honey without that. In 1851, the American minister <b>Lorenzo Langstroth</b> noticed that bees leave a gap of about <b>6 to 9 mm</b>, the <b>bee space</b>, for walking, and keep it clear. Narrower, and they glue it shut with <b>propolis</b>. Wider, and they fill it with comb. Build the frames of a box to leave exactly that gap and each one lifts out on its own. He patented the hive in 1852.</p>
    <p>Later came wax foundation, the honey extractor (about 1865), and the smoker. Honey could be spun out and the comb given back to the bees to refill, so the colony survived.</p>
    <p class="tip"><b>Try it:</b> lift the frame with the gap at its middle setting. Then squeeze the gap to 3 mm, and open it to 14 mm, and try again.</p>`,
  terms: [
    { t: 'Skep', d: 'A dome-shaped basket of coiled straw used as a hive for centuries. It has no frames.' },
    { t: 'Bee space', d: 'The gap of about 6 to 9 mm that bees keep clear. Frame hives are built to leave it.' },
    { t: 'Propolis', d: 'A sticky resin the bees gather from buds and use to seal small gaps.' },
    { t: 'Frame', d: 'A wooden rectangle that holds one comb, so it can be lifted out whole.' },
    { t: 'Extractor', d: 'A drum that spins honey out of the cells so the comb can be reused.' },
  ],
  defaults: { gap: 8, lift: 0 },
  controls: [
    { key: 'gap', type: 'range', label: 'Gap between two frames', min: 2, max: 15, step: 0.5, ends: ['tight', 'wide'], fmt: (v) => v + ' mm' },
    { key: 'lift', type: 'range', label: 'Lift a frame', min: 0, max: 1, step: 0.01, ends: ['down', 'out'], fmt: (v) => Math.round(v * 100) + '%' },
  ],
  quiz: [
    { q: 'What is the bee space?', options: ['The space inside a skep', 'A gap of about 6 to 9 mm that bees leave open', 'The distance to the flowers', 'A queen cell'], answer: 1, why: 'Narrower gaps are glued with propolis and wider ones are filled with comb, so frames are built to leave this gap.' },
    { q: 'Why was a skep hard on the colony?', options: ['It was too small for the queen', 'To get the honey you cut out the comb, often killing the bees', 'It had no roof', 'Bees disliked straw'], answer: 1, why: 'There were no movable frames, so harvesting meant destroying comb, and often the colony.' },
    { q: 'About when is the earliest picture of beekeeping?', options: ['About 2400 BCE in Egypt', '1851 CE in America', 'About 100 CE in Rome', '1973 CE'], answer: 0, why: 'A relief from the sun temple of Nyuserre at Abu Gorab, built in the 5th dynasty, shows keepers at work.' },
  ],
  reel: [{ ms: 5600, caption: 'In 1851 Langstroth found the bee space: leave a gap of 6 to 9 mm and bees leave the frames free to lift.', set: { gap: 8 }, anim: { lift: [0, 1] }, spin: 0 }],

  build({ stage }) {
    const root = new THREE.Group(); stage.root.add(root);
    const rnd = rng(9);
    // the skep
    const skep = new THREE.Group(); skep.position.set(-4.1, 0, 0); root.add(skep);
    const prof = []; for (let i = 0; i <= 20; i++) { const a = (i / 20) * (Math.PI / 2); prof.push(new THREE.Vector2(Math.cos(a) * 0.95, Math.sin(a) * 1.25)); }
    const dome = new THREE.Mesh(new THREE.LatheGeometry(prof, 36), new THREE.MeshStandardMaterial({ color: 0xc9a352, roughness: 0.9 })); dome.castShadow = true; skep.add(dome);
    for (let i = 1; i < 8; i++) { const a = (i / 8) * (Math.PI / 2) * 0.96, r = Math.cos(a) * 0.955, ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 6, 36), M.matte(0x8a6a2a)); ring.rotation.x = Math.PI / 2; ring.position.y = Math.sin(a) * 1.25; skep.add(ring); }
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), M.matte(0x120a04)); hole.position.set(0, 0.3, 0.9); skep.add(hole);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.2, 1.6), M.matte(0x7b5c2e)); stand.position.set(-4.1, -0.1, 0); root.add(stand);
    // the frame hive, seen from the front with the front wall left off
    const BX = 0.3, nF = 8, rowW = nF * FW + (nF - 1) * NOM;
    const wood = M.matte(0xd8b074);
    const bottom = new THREE.Mesh(new THREE.BoxGeometry(rowW + 0.7, 0.2, 1.8), wood); bottom.position.set(BX, 0.1, 0);
    const wl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 1.8), wood); wl.position.set(BX - rowW / 2 - 0.4, 1.2, 0);
    const wr = wl.clone(); wr.position.x = BX + rowW / 2 + 0.4 + 0.5;
    const wb = new THREE.Mesh(new THREE.BoxGeometry(rowW + 1.3, 2.2, 0.12), wood); wb.position.set(BX + 0.25, 1.2, -0.9);
    root.add(bottom, wl, wr, wb);
    const frames = [];
    for (let i = 0; i < nF; i++) {
      const f = new THREE.Group();
      const comb = new THREE.Mesh(new THREE.BoxGeometry(FW, 1.5, 1.3), new THREE.MeshStandardMaterial({ color: i < 6 ? 0xe0a823 : 0xd9b86a, roughness: 0.5 })); comb.castShadow = true;
      const top = new THREE.Mesh(new THREE.BoxGeometry(FW + 0.04, 0.12, 1.6), wood); top.position.y = 0.8;
      f.add(comb, top); root.add(f); frames.push(f);
    }
    const gapMat = new THREE.MeshStandardMaterial({ color: 0x8a6a2f, roughness: 0.7 });
    const blobs = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), gapMat); m.castShadow = true; root.add(m); return m; });
    const lSkep = stage.label('straw skep: cut out the comb to harvest', [-4.1, 2.0, 0], root, 'hot'), lHive = stage.label('', [BX, 2.85, 0], root, 'hot');
    lSkep.element.style.setProperty('--c', COL.heat);
    let S = { gap: 8, lift: 0 }, key = '', T = 0;
    const bA = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'The bee space', 'gap between frames');
      const x0 = 30, x1 = w - 30, X = (mm) => x0 + (mm / 15) * (x1 - x0), y = 120;
      [[0, 6, COL.propolis, 'glued shut'], [6, 9, COL.ok, 'free'], [9, 15, COL.wax, 'built over with comb']].forEach(([a, b, c, t]) => { g.fillStyle = c; g.globalAlpha = 0.85; g.fillRect(X(a), y, X(b) - X(a), 60); g.globalAlpha = 1; g.font = 'bold 17px sans-serif'; g.fillStyle = '#111'; g.fillText(t, X(a) + 8, y + 36); });
      g.font = '17px sans-serif'; g.fillStyle = 'rgba(255,255,255,.7)'; [0, 3, 6, 9, 12, 15].forEach((v) => g.fillText(v, X(v) - 4, y + 86));
      g.fillText('millimetres', x1 - 90, y + 110);
      g.fillStyle = COL.hot; g.beginPath(); g.moveTo(X(S.gap), y - 6); g.lineTo(X(S.gap) - 11, y - 28); g.lineTo(X(S.gap) + 11, y - 28); g.fill();
      g.font = '18px sans-serif'; g.fillStyle = 'rgba(255,255,255,.8)'; wrap(g, 'Langstroth patented 3/8 inch (9.5 mm) as the upper limit in 1852.', 20, 270, w - 40, 26);
    }, B1);
    const bB = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'Moments in beekeeping');
      const rows = [['c. 2400 BCE', 'Egyptian temple relief of keepers and hives'], ['1851', 'Langstroth finds the bee space (patent 1852)'], ['1865', 'Hruschka\'s honey extractor'], ['1973', 'Nobel Prize to von Frisch for the dance']];
      rows.forEach(([d, t], i) => { const y = 74 + i * 72; g.font = 'bold 22px sans-serif'; g.fillStyle = COL.amber; g.fillText(d, 20, y); g.font = '19px sans-serif'; g.fillStyle = 'rgba(255,255,255,.82)'; wrap(g, t, 20, y + 28, w - 40, 24); });
    }, B2);

    return {
      update(dt, s) {
        dt = Math.max(0, Math.min(dt, 0.05)); S = s; T += dt;
        const narrow = fitNarrow(stage, [lSkep]); layout([bA, bB], stage, -0.4);
        const st = state(s.gap), gW = s.gap * MM, free = st === 'free', lift = free ? s.lift : Math.min(s.lift, 0.06);
        const x0 = BX - rowW / 2 + FW / 2;
        frames.forEach((f, i) => {
          let x = x0 + i * (FW + NOM); if (i >= 4) x += gW - NOM;
          f.position.set(x, 1.15 + (i === 3 ? lift * 1.5 : 0) + (i === 3 && !free && s.lift > 0.06 ? Math.sin(T * 40) * 0.01 : 0), 0);
        });
        const mid = x0 + 3 * (FW + NOM) + FW / 2 + gW / 2;
        blobs.forEach((b, i) => {
          b.visible = !free; b.position.set(mid, 0.7 + i * 0.3, (i % 2 ? 0.25 : -0.25));
          if (st === 'glued') { gapMat.color.set(0x8a6a2f); b.scale.set(Math.max(0.2, gW / 0.35), 0.8, 1.6); } else { gapMat.color.set(0xf0dca0); b.scale.set(Math.max(0.4, gW / 0.35 - 0.2), 0.9, 1.9); }
        });
        lHive.element.style.setProperty('--c', free ? COL.ok : COL.bad);
        lHive.element.innerHTML = free ? '<b>frame lifts out clean</b>' : st === 'glued' ? '<b>stuck: glued with propolis</b>' : '<b>stuck: bees built comb across</b>';
        lSkep.visible = !narrow;
        const kk = `${s.gap}`; if (kk !== key) { key = kk; bA.redraw(); }
        if (!bB.done) { bB.redraw(); bB.done = true; }
      },
      readout: (s) => { const st = state(s.gap); return ro(`<div class="big">${s.gap} mm gap</div>
        <div class="row"><span>The bees will</span><b style="color:${st === 'free' ? COL.ok : COL.bad}">${st === 'free' ? 'leave it clear' : st === 'glued' ? 'glue it shut' : 'fill it with comb'}</b></div>
        <div class="row"><span>The frame</span><b>${st === 'free' ? 'lifts out' : 'is stuck'}</b></div>
        <small>The bee space is about 6 to 9 mm (1/4 to 3/8 inch). The range is a rule of thumb that varies a little by race.</small>`); },
    };
  },
};
