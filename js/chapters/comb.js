// Chapter 4: the hexagon. Wax and geometry.
// Facts: the honeycomb conjecture (hexagons divide a plane into equal areas with least total
// perimeter) was proved by Thomas Hales in 1999. For n-sided regular cells of area A the
// perimeter is sqrt(4 n tan(π/n) A): hexagon 1.00, square 1.07, triangle 1.22 times the hexagon's.
// Circles beat all three on perimeter (0.95) but cannot tile: packed as closely as they go they
// leave 9.3% of the plane empty. Worker cells are about 5.2 to 5.5 mm across the flats; drone cells
// are about 6.2 to 7 mm (ranges from beekeeping references; hives vary by race). Wax is made by
// four pairs of glands under the abdomen; reported costs are about 6 to 8 kg of honey eaten per
// kilogram of wax (a popular range, not checked at a primary source). How bees get hexagons is still
// debated: one account (Pirk et al. 2004; Karihaloo et al. 2013) says they build round cells and warm,
// soft wax flows into hexagons; another says they build hexagons directly.
import { THREE, M, COL, board, panelBg, title, bars, wrap, clamp, fitNarrow, layout, ro, VIEW, BW, BH, B1, B2, TAU, hx } from '../honey.js';

const SHAPES = { circle: { n: 40, name: 'Circle' }, triangle: { n: 3, name: 'Triangle' }, square: { n: 4, name: 'Square' }, hexagon: { n: 6, name: 'Hexagon' } };
const area = (w) => (Math.sqrt(3) / 2) * w * w;                                   // mm², hexagon of width w across the flats
const perim = (shape, A) => (shape === 'circle' ? Math.sqrt(4 * Math.PI * A) : Math.sqrt(4 * SHAPES[shape].n * Math.tan(Math.PI / SHAPES[shape].n) * A));
const rel = (shape, A) => perim(shape, A) / perim('hexagon', A);
const PX = 0.1;      // world units per mm
const CX = -0.6, CY = 3.3, HW = 3.3, HH = 1.95;

function tiling(shape, wmm) {
  const A = area(wmm) * PX * PX, out = [];
  let R, rot = 0;
  if (shape === 'hexagon') { const w = wmm * PX; R = w / Math.sqrt(3); for (let r = 0; r * 1.5 * R < 2 * HH + 1; r++) for (let c = 0; c * w < 2 * HW + 1; c++) out.push([c * w + (r % 2 ? w / 2 : 0) - HW, r * 1.5 * R - HH, 0]); }
  else if (shape === 'square') { const s = Math.sqrt(A); R = s / Math.SQRT2; rot = Math.PI / 4; for (let r = 0; r * s < 2 * HH + 1; r++) for (let c = 0; c * s < 2 * HW + 1; c++) out.push([c * s - HW, r * s - HH, rot]); }
  else if (shape === 'triangle') {
    const a = Math.sqrt((4 * A) / Math.sqrt(3)), h = (a * Math.sqrt(3)) / 2; R = a / Math.sqrt(3);
    for (let j = 0; j * h < 2 * HH + 1; j++) for (let m = 0; m * a * 0.5 < 2 * HW + 1; m++) { const up = (m + j) % 2 === 0; out.push([m * a * 0.5 - HW, j * h + (up ? h / 3 : (2 * h) / 3) - HH, up ? Math.PI : 0]); }
  } else { R = Math.sqrt(A / Math.PI); const d = 2 * R; for (let r = 0; r * d * 0.866 < 2 * HH + 1; r++) for (let c = 0; c * d < 2 * HW + 1; c++) out.push([c * d + (r % 2 ? R : 0) - HW, r * d * 0.866 - HH, 0]); }
  const keep = out.filter((p) => Math.abs(p[0]) <= HW - R * 0.2 && Math.abs(p[1]) <= HH - R * 0.2);
  return { R, cells: keep.slice(0, 400) };
}

export default {
  id: 'comb',
  short: 'The hexagon',
  title: 'Why the cells are hexagons',
  subtitle: 'Wax costs the bees a lot of honey, so the comb has to hold the most for the least.',
  view: VIEW,
  learn: `<p>Beeswax is made by four pairs of glands under a worker's abdomen, in tiny flakes, at the warmth of the brood nest (about 33 to 36 °C). It is costly: reported figures run from <b>6 to 8 kg of honey eaten</b> for every kilogram of wax. So wax is not something to waste.</p>
    <p>A comb must be a set of equal rooms that fit together with <b>no gaps</b>. Only three regular shapes tile a flat surface that way: triangles, squares and hexagons. For rooms of the same size the hexagon has the <b>shortest walls</b>. A square needs about 7% more wall; a triangle about 22% more. Whole walls are shared between neighbours, so every saving counts twice.</p>
    <p>Circles use even less wall, but they cannot fit together. Packed as close as they go they leave a gap of about 9% of the area, which is wasted room. That a hexagon grid is the best way to divide a surface was a guess for two thousand years (the <b>honeycomb conjecture</b>) and was proved by the mathematician Thomas Hales in 1999.</p>
    <p>How the bees get there is still argued. One account says they build round cells and the warm, soft wax flows into hexagons. Another says they build hexagons directly. Either way, the shape is the one the maths prefers.</p>
    <p class="tip"><b>Try it:</b> flip between the shapes at the same room size and watch the bar for the wax. Then drag the room size from a worker cell to a drone cell.</p>`,
  terms: [
    { t: 'Honeycomb conjecture', d: 'The claim that regular hexagons divide a surface into equal areas with the least total wall. Proved by Thomas Hales in 1999.' },
    { t: 'Tiling', d: 'Covering a flat surface with shapes that fit together with no gaps.' },
    { t: 'Worker cell', d: 'A cell for raising worker bees or storing honey. About 5.2 to 5.5 mm across.' },
    { t: 'Drone cell', d: 'A larger cell, about 6.2 to 7 mm across, for raising male bees.' },
    { t: 'Beeswax', d: 'A wax the workers make in glands on their abdomens. It is soft at hive warmth and firm in the cold.' },
  ],
  defaults: { shape: 'hexagon', width: 5.4 },
  controls: [
    { key: 'shape', type: 'seg', label: 'Cell shape', options: Object.entries(SHAPES).map(([v, o]) => ({ v, label: o.name })) },
    { key: 'width', type: 'range', label: 'Room size (width of a hexagon)', min: 4.5, max: 7, step: 0.1, ends: ['worker cell', 'drone cell'], fmt: (v) => v.toFixed(1) + ' mm' },
  ],
  quiz: [
    { q: 'Which shapes can regular cells be, to fit together with no gaps?', options: ['Triangle, square, hexagon', 'Circle, pentagon, octagon', 'Only hexagons', 'Any shape'], answer: 0, why: 'Only triangles, squares and hexagons tile a flat surface. Circles leave gaps and regular pentagons do not fit.' },
    { q: 'Of those three, which needs the least wall for rooms of equal size?', options: ['Triangle', 'Square', 'Hexagon', 'They are equal'], answer: 2, why: 'Per unit of room, the hexagon has the shortest wall. The square needs about 7% more and the triangle about 22% more.' },
    { q: 'Who proved the honeycomb conjecture in 1999?', options: ['Charles Darwin', 'Thomas Hales', 'Karl von Frisch', 'Lorenzo Langstroth'], answer: 1, why: 'Hales, a mathematician, gave the proof. Pappus of Alexandria had stated the idea about 1,700 years before.' },
  ],
  reel: [{ ms: 5200, caption: 'Hexagons fit with no gaps, and use the least wall for the room they hold.', set: { shape: 'hexagon', width: 5.4 }, anim: { shape: ['square', 'hexagon'] }, spin: 0 }],

  build({ stage }) {
    const root = new THREE.Group(); stage.root.add(root);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2 * HW + 0.4, 2 * HH + 0.4), M.matte(0x17110a)); back.position.set(CX, CY, -0.02); root.add(back);
    const wallM = new THREE.MeshStandardMaterial({ color: 0xd9a846, roughness: 0.6, side: THREE.DoubleSide }), fillM = new THREE.MeshStandardMaterial({ color: 0xe89b12, roughness: 0.25, emissive: 0x6a3a00, emissiveIntensity: 0.3 });
    let S = { shape: 'hexagon', width: 5.4 };
    let walls = null, fills = null, key = '', geoKey = '', cur = { cells: [], R: 0.3 };
    const grp = new THREE.Group(); grp.position.set(CX, CY, 0); root.add(grp);
    const o = new THREE.Object3D();
    const lGap = stage.label('gaps: wasted room', [CX + HW - 0.6, CY + HH + 0.35, 0], root, 'hot'); lGap.element.style.setProperty('--c', COL.bad);
    function rebuild(s) {
      cur = tiling(s.shape, s.width);
      const n = SHAPES[s.shape].n;
      if (walls) { grp.remove(walls, fills); walls.geometry.dispose(); fills.geometry.dispose(); walls.dispose(); fills.dispose(); }
      const wg = new THREE.CylinderGeometry(cur.R * 0.995, cur.R * 0.995, 1, n, 1, true); wg.rotateX(Math.PI / 2);
      const fg = new THREE.CylinderGeometry(cur.R * 0.9, cur.R * 0.9, 1, n, 1, false); fg.rotateX(Math.PI / 2);
      walls = new THREE.InstancedMesh(wg, wallM, cur.cells.length); fills = new THREE.InstancedMesh(fg, fillM, cur.cells.length);
      cur.cells.forEach((p, i) => {
        o.position.set(p[0], p[1], 0.2); o.rotation.set(0, 0, p[2]); o.scale.set(1, 1, 0.4); o.updateMatrix(); walls.setMatrixAt(i, o.matrix);
        o.position.z = 0.16; o.scale.z = 0.32; o.updateMatrix(); fills.setMatrixAt(i, o.matrix);
      });
      walls.castShadow = fills.castShadow = true; grp.add(walls, fills);
    }
    const bA = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'Wall needed', 'same room, hexagon = 1.00');
      const A = area(S.width), rows = ['triangle', 'square', 'hexagon', 'circle'].map((k) => ({ label: SHAPES[k].name, value: rel(k, A), color: k === S.shape ? COL.amber : 'rgba(255,184,48,.35)', lcol: k === S.shape ? '#fff' : 'rgba(255,255,255,.65)', text: k === 'circle' ? '0.95 but no tiling' : rel(k, A).toFixed(2) }));
      bars(g, rows, { x: 20, y: 62, w: w - 20, rowH: 62, labelW: 130, max: 1.5, font: 20 });
      g.font = '17px sans-serif'; g.fillStyle = 'rgba(255,255,255,.6)'; wrap(g, 'Circles use least wall, but packed tightly they leave 9.3% of the area empty.', 20, 330, w - 40, 22);
    }, B1);
    const bB = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'The cost of a comb');
      g.font = '20px sans-serif'; g.fillStyle = 'rgba(255,255,255,.85)';
      let y = wrap(g, 'Bees eat about 6 to 8 kg of honey for each kilogram of wax they build. Every millimetre of wall counts, twice, because neighbours share it.', 20, 74, w - 40, 27);
      y = wrap(g, 'Thomas Hales proved the hexagon is the best grid in 1999. Pappus of Alexandria wrote about the idea around 340 CE.', 20, y + 16, w - 40, 27);
      g.font = '17px sans-serif'; g.fillStyle = 'rgba(255,255,255,.55)'; wrap(g, 'Cost ranges are popular figures; they vary with hive and flow.', 20, y + 22, w - 40, 22);
    }, B2);
    return {
      update(dt, s) {
        S = s; fitNarrow(stage, []); layout([bA, bB], stage, -0.4);
        const k = `${s.shape}|${s.width}`;
        if (k !== geoKey) { geoKey = k; rebuild(s); bA.redraw(); }
        lGap.visible = s.shape === 'circle' && stage.host.clientWidth > 560;
        if (!bB.done) { bB.redraw(); bB.done = true; }
      },
      readout: (s) => { const A = area(s.width), P = perim(s.shape, A); return ro(`<div class="big">${SHAPES[s.shape].name} cells</div>
        <div class="row"><span>Room per cell</span><b>${A.toFixed(1)} mm²</b></div>
        <div class="row"><span>Wall round one cell</span><b>${P.toFixed(1)} mm · ${(rel(s.shape, A) * 100).toFixed(0)}% of a hexagon's</b></div>
        <div class="row"><span>Cells per 100 cm², one face</span><b>${Math.round(1e4 / A).toLocaleString('en-GB')}</b></div>
        <small>${s.shape === 'circle' ? 'Circles leave 9.3% of the area empty, so they cannot make a comb.' : s.shape === 'hexagon' ? 'Worker cells are about 5.2 to 5.5 mm across; drone cells about 6.2 to 7 mm.' : 'For the same room, a hexagon uses less wall.'}</small>`); },
    };
  },
};
