// Chapter 6: the waggle dance.
// Facts (Karl von Frisch, Nobel Prize 1973; decoded in his 1940s work): on the vertical comb, the angle
// between the waggle run and straight up equals the angle between the flowers and the sun, measured
// from the hive. The length of the run tells distance: roughly 1 second of waggling per kilometre; reported
// values run from about 0.75 to 1.3 km per second by race and study (e.g. about 75 ms per 100 m in one
// Italian bee study). The body waggles at about 13 to 15 times a second. Followers read the dance in the
// dark by touch and sound. The picture is shown at half speed so that the waggle can be seen.
import { THREE, M, COL, board, panelBg, title, wrap, rng, makeBee, beeKit, clamp, lerp, fitNarrow, layout, ro, VIEW, BW, BH, B1, B2, TAU } from '../honey.js';
import { arrow, canvasTexture } from '../kit.js';

const CX = -1.5, CY = 3.6, L = 1.3, SLOW = 0.5, TR = 0.95;
const dur = (d) => d / 1000;                                   // seconds, middle of the reported range
const durLo = (d) => d / 1300, durHi = (d) => d / 750;
const deg = (v) => (v > 0 ? `${v}° right of the sun` : v < 0 ? `${-v}° left of the sun` : 'straight at the sun');

export default {
  id: 'dance',
  short: 'The waggle dance',
  title: 'A map in a wiggle',
  subtitle: 'A forager tells her sisters where the flowers are, with a dance in the dark.',
  view: VIEW,
  learn: `<p>Back in the hive, a forager that has found rich flowers dances on the vertical comb in the dark. Her dance is a figure of eight with a straight middle, the <b>waggle run</b>. She shakes her body from side to side about 13 to 15 times a second while she walks forward. Then she loops back and repeats, taking the left and right loops in turn.</p>
    <p>The run is a map. <b>Up on the comb stands for the direction of the sun.</b> If the run points 40° to the right of straight up, the flowers are 40° to the right of the sun, as seen from the hive. The <b>length of the waggle</b> gives the distance: very roughly one second for each kilometre.</p>
    <p>Sisters crowd round, touching her with their antennae, and fly out to find the place. Over the day the sun moves, and the dancer's angle moves with it.</p>
    <p>The Austrian zoologist Karl von Frisch worked this out over two decades of experiments and shared the 1973 Nobel Prize in Physiology or Medicine for it. Doubters argued that bees found food by smell alone. In 2005, tracking with harmonic radar showed that recruits flew to the place the dance pointed to.</p>
    <p class="tip"><b>Try it:</b> turn the bearing and watch the waggle run lean to the same angle. Make the flowers further away and the run takes longer. The dance is shown at half speed.</p>`,
  terms: [
    { t: 'Waggle run', d: 'The straight, shaking part of the dance. Its angle and length carry the message.' },
    { t: 'Bearing', d: 'The direction to the flowers, measured as an angle from the direction of the sun.' },
    { t: 'Recruit', d: 'A bee that follows a dance and then flies out to the place it describes.' },
    { t: 'Round dance', d: 'A simpler circling dance for flowers very near the hive.' },
    { t: 'Harmonic radar', d: 'A tracking method that follows a bee carrying a tiny tag. It was used to check the dance.' },
  ],
  defaults: { angle: 40, dist: 900 },
  controls: [
    { key: 'angle', type: 'range', label: 'Flowers: angle from the sun', min: -170, max: 170, step: 1, ends: ['left', 'right'], fmt: (v) => (v > 0 ? '+' : '') + v + '°' },
    { key: 'dist', type: 'log', label: 'Flowers: distance', min: 200, max: 3000, ends: ['200 m', '3 km'], fmt: (v) => (v < 1000 ? Math.round(v / 10) * 10 + ' m' : (v / 1000).toFixed(1) + ' km') },
  ],
  quiz: [
    { q: 'On the dance floor, what does "straight up" on the comb stand for?', options: ['North', 'The direction of the sun', 'The hive door', 'Gravity only'], answer: 1, why: 'The angle of the run from vertical is the angle of the flowers from the sun.' },
    { q: 'What does the length of the waggle run tell the others?', options: ['The kind of flower', 'How far away the flowers are', 'How sweet the nectar is', 'The time of day'], answer: 1, why: 'Distance: roughly a second of waggling for each kilometre.' },
    { q: 'Who decoded the dance, and won a Nobel Prize for it in 1973?', options: ['Karl von Frisch', 'Charles Darwin', 'Langstroth', 'Aristotle'], answer: 0, why: 'Karl von Frisch shared the 1973 Nobel Prize in Physiology or Medicine.' },
  ],
  reel: [{ ms: 5400, caption: 'A bee dances on the comb: the angle of her run is the angle to the flowers from the sun, its length the distance.', anim: { angle: [-50, 60] }, spin: 0 }],

  build({ stage }) {
    const root = new THREE.Group(); stage.root.add(root);
    const rnd = rng(3), kit = beeKit();
    const hex = canvasTexture(512, 400, (g, w, h) => {
      g.fillStyle = '#2a1c08'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b4a14'; g.lineWidth = 3;
      const R = 22, dx = Math.sqrt(3) * R;
      for (let r = -1; r < h / (1.5 * R) + 1; r++) for (let c = -1; c < w / dx + 1; c++) {
        const x = c * dx + (r % 2 ? dx / 2 : 0), y = r * 1.5 * R; g.beginPath();
        for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i + Math.PI / 6; g.lineTo(x + R * Math.cos(a), y + R * Math.sin(a)); }
        g.closePath(); g.stroke();
      }
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 4.6), new THREE.MeshBasicMaterial({ map: hex.tex })); panel.position.set(CX, CY, -0.05); root.add(panel);
    const dancer = makeBee(kit, 0.5); dancer.inner.rotation.x = Math.PI / 2; dancer.position.z = 0.15; root.add(dancer);
    const fol = Array.from({ length: 7 }, (_, i) => {
      const b = makeBee(kit, 0.4); b.inner.rotation.x = Math.PI / 2; const a = (i / 7) * TAU + 0.4, r = 1.35 + (i % 2) * 0.45;
      const p = [CX + Math.cos(a) * r * 1.15, CY + Math.sin(a) * r * 0.95]; b.position.set(p[0], p[1], 0.1); b.rotation.z = Math.atan2(CY - p[1], CX - p[0]); root.add(b); return b;
    });
    const trail = new THREE.Group(); root.add(trail);
    const up = arrow(0xffb830, 1.2, 0.3, 0.05); up.position.set(CX - 3.4, 2.3, 0.2); root.add(up);
    const lUp = stage.label('up on the comb = toward the sun', [CX - 3.4, 3.9, 0.2], root, 'hot'); lUp.element.style.setProperty('--c', COL.amber);
    const lRun = stage.label('', [CX, CY - 2.6, 0.2], root, 'hot'); lRun.element.style.setProperty('--c', COL.leaf);
    let S = { angle: 40, dist: 900 }, key = '', T = 0;

    const bA = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'Out in the field', 'map, sun is up');
      const cx = 316, cy = 215, R = 130; g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2;
      [0.33, 0.66, 1].forEach((k) => { g.beginPath(); g.arc(cx, cy, R * k, 0, TAU); g.stroke(); });
      g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '14px sans-serif'; g.fillText('3 km', cx + R * 0.7, cy - R * 0.76);
      g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(cx, cy - R - 12, 14, 0, TAU); g.fill();
      g.strokeStyle = '#ffd24a'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - R + 10); g.stroke(); g.setLineDash([]);
      const a = (S.angle * Math.PI) / 180, r = 30 + (R - 30) * (Math.log(S.dist / 200) / Math.log(15)), fx = cx + Math.sin(a) * r, fy = cy - Math.cos(a) * r;
      g.strokeStyle = COL.leaf; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(fx, fy); g.stroke();
      g.fillStyle = COL.fru; g.beginPath(); g.arc(fx, fy, 14, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#e8a317'; g.fillRect(cx - 12, cy - 12, 24, 24);
      g.font = 'bold 16px sans-serif'; g.fillStyle = '#fff'; g.fillText('hive', cx - 16, cy + 30); g.fillStyle = COL.fru; g.fillText('flowers', fx + 18, fy + 5);
    }, B1);
    const bB = board(root, BW, BH, 632, 364, (g, w, h) => {
      panelBg(g, w, h); title(g, 'Reading the dance');
      g.font = 'bold 26px sans-serif'; g.fillStyle = COL.leaf; g.fillText('Run leans ' + Math.abs(S.angle) + '° ' + (S.angle < 0 ? 'left' : 'right'), 20, 82);
      g.fillStyle = COL.heat; g.fillText(`Waggles ${dur(S.dist).toFixed(1)} s`, 20, 126);
      g.font = '19px sans-serif'; g.fillStyle = 'rgba(255,255,255,.82)';
      let y = wrap(g, `That points ${deg(S.angle)}, about ${S.dist >= 1000 ? (S.dist / 1000).toFixed(1) + ' km' : Math.round(S.dist / 10) * 10 + ' m'} away. Reported rates run from ${durLo(S.dist).toFixed(1)} to ${durHi(S.dist).toFixed(1)} s for this distance, by bee race.`, 20, 170, w - 40, 26);
      g.font = '16px sans-serif'; g.fillStyle = 'rgba(255,255,255,.55)'; wrap(g, 'Roughly 1 second of waggling per kilometre. The dance is shown at half speed.', 20, y + 18, w - 40, 22);
    }, B2);

    const path = (t, tw, th) => {
      const cyc = 2 * (tw + TR), c = Math.floor(t / cyc), q = t - c * cyc, ux = Math.sin(th), uy = Math.cos(th), vx = Math.cos(th), vy = -Math.sin(th);
      if (q < tw) { const p = q / tw; return { x: CX + ux * L * (p - 0.5), y: CY + uy * L * (p - 0.5), run: true, wob: Math.sin(q * 2 * Math.PI * 13 * SLOW) }; }
      if (q < tw + TR) { const s = Math.PI * ((q - tw) / TR); return { x: CX + ux * (L / 2) * Math.cos(s) + vx * 0.4 * Math.sin(s), y: CY + uy * (L / 2) * Math.cos(s) + vy * 0.4 * Math.sin(s), run: false, wob: 0 }; }
      if (q < 2 * tw + TR) { const p = (q - tw - TR) / tw; return { x: CX + ux * L * (p - 0.5), y: CY + uy * L * (p - 0.5), run: true, wob: Math.sin(q * 2 * Math.PI * 13 * SLOW) }; }
      const s = Math.PI * ((q - 2 * tw - TR) / TR); return { x: CX + ux * (L / 2) * Math.cos(s) - vx * 0.4 * Math.sin(s), y: CY + uy * (L / 2) * Math.cos(s) - vy * 0.4 * Math.sin(s), run: false, wob: 0 };
    };
    return {
      update(dt, s) {
        dt = Math.max(0, Math.min(dt, 0.05)); S = s; T += dt;
        const narrow = fitNarrow(stage, [lUp]); layout([bA, bB], stage, -0.4);
        const th = (s.angle * Math.PI) / 180, tw = Math.max(0.3, dur(s.dist) / SLOW), t = T * 1;
        const p = path(t, tw, th), q = path(t + 0.02, tw, th);
        dancer.position.set(p.x, p.y, 0.18); dancer.rotation.z = Math.atan2(q.y - p.y, q.x - p.x); dancer.ab.rotation.y = p.run ? p.wob * 0.5 : 0; dancer.flap(T, 12, 0.6);
        fol.forEach((b, i) => { b.ab.rotation.y = Math.sin(T * 3 + i) * 0.1; b.position.z = 0.1; });
        lRun.element.innerHTML = p.run ? '<b>waggle run</b>' : 'loop back'; lRun.visible = !narrow;
        lUp.visible = !narrow;
        const kk = `${s.angle}|${s.dist}`; if (kk !== key) { key = kk; bA.redraw(); bB.redraw(); }
      },
      readout: (s) => ro(`<div class="big">${deg(s.angle)}</div>
        <div class="row"><span>Distance</span><b>${s.dist >= 1000 ? (s.dist / 1000).toFixed(1) + ' km' : Math.round(s.dist / 10) * 10 + ' m'}</b></div>
        <div class="row"><span>Waggle run lasts about</span><b>${dur(s.dist).toFixed(1)} s</b></div>
        <small>About 1 s per km; reports run from 0.75 to 1.3 km per second by bee race. Shown at half speed.</small>`),
    };
  },
};
