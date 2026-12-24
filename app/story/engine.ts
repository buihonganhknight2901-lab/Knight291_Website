// Đội hình drone: mỗi cảnh là một hàm theo thời gian, nên tua tới lui đều được.
export const N = 1400;
const F = 900, HY = 540, Z = 18;
type P2 = [number, number];
type V3 = [number, number, number];
type RGB = [number, number, number];
// một điểm sáng trong đội hình: vị trí, màu, độ sáng và cỡ
type Dot = { x: number; y: number; c: RGB; a: number; r: number };
export type Drone = { x: number; y: number; z: number; alt: number; lit: number; c: RGB; r: number };
type Scene = { t0: number; m: number; focus: P2; fn: (t: number) => Dot[] };
export type Rect = { x: number; y: number; w: number; h: number };

const PEARL: RGB = [255, 236, 214], ROSE: RGB = [255, 150, 170], AMBER: RGB = [255, 186, 92];
const ICE: RGB = [190, 240, 255], AZURE: RGB = [70, 160, 255], MINT: RGB = [120, 255, 210];
const VIOLET: RGB = [176, 128, 255], GOLD: RGB = [255, 208, 96], RED: RGB = [255, 96, 64], STEEL: RGB = [170, 196, 255];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const mix = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const blend = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const frac = (v: number) => v - Math.floor(v);
const polar = (p: P2, a: number, l: number): P2 => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l];

// Khối thuôn từ a đến b: viền sáng rõ, ruột thưa và mờ hơn để thấy được hình khối
function capsule(a: P2, b: P2, r0: number, r1: number, n: number, c: RGB, lum = 1): Dot[] {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  const edge = Math.round(n * 0.56), half = Math.ceil(edge / 2);
  return Array.from({ length: n }, (_, i) => {
    const rim = i < edge;
    const u = rim ? (Math.floor(i / 2) + 0.5) / half : (i - edge + 0.5) / (n - edge);
    const v = rim ? (i % 2 ? 1 : -1) : (frac(i * 0.618034) * 2 - 1) * 0.72;
    const r = r0 + (r1 - r0) * u;
    return { x: a[0] + dx * u + nx * v * r, y: a[1] + dy * u + ny * v * r, c, a: lum * (rim ? 0.72 : 0.26), r: rim ? 0.82 : 0.62 };
  });
}
function disc(o: P2, rad: number, n: number, c: RGB, lum = 1): Dot[] {
  const edge = Math.round(n * 0.55);
  return Array.from({ length: n }, (_, i) => {
    const rim = i < edge, th = rim ? (i / edge) * 2 * Math.PI : i * 2.39996;
    const r = rim ? rad : rad * 0.82 * Math.sqrt((i - edge + 0.5) / (n - edge));
    return { x: o[0] + Math.cos(th) * r, y: o[1] + Math.sin(th) * r, c, a: lum * (rim ? 0.75 : 0.3), r: rim ? 0.82 : 0.65 };
  });
}
// đường gấp khúc rải đều
function path(pts: P2[], n: number, c: RGB, lum = 1, size = 1, closed = false): Dot[] {
  const p = closed ? [...pts, pts[0]] : pts, d = [0];
  for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const total = d[d.length - 1];
  return Array.from({ length: n }, (_, k) => {
    const s = total * (closed ? k / n : k / Math.max(1, n - 1));
    let i = 1;
    while (i < p.length - 1 && d[i] < s) i++;
    const q = mix(p[i - 1], p[i], (s - d[i - 1]) / (d[i] - d[i - 1] || 1));
    return { x: q[0], y: q[1], c, a: lum, r: size };
  });
}
const rect = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

// ---------- người ----------
type Pose = {
  hip: P2; lean: number; scale: number; head?: number;
  // [đùi, cẳng chân] và [bắp tay, cẳng tay]: góc tính từ phương thẳng đứng, dương là về phía trước
  near: P2; far: P2; armNear: P2; armFar: P2;
};
// tỉ lệ số drone cho từng phần, cộng lại bằng 1
function human(o: Pose, n: number, top: RGB, bottom: RGB): { dots: Dot[]; hands: [P2, P2] } {
  const k = o.scale, neck = polar(o.hip, Math.PI - o.lean, 100 * k);
  const chest = mix(o.hip, neck, 0.66), sh = mix(o.hip, neck, 0.88);
  const head = polar(neck, Math.PI - o.lean - (o.head ?? 0), 34 * k);
  let used = 0, acc = 0;
  const take = (f: number) => { acc += f; const m = Math.round(acc * n) - used; used += m; return m; };
  const mid = blend(top, bottom, 0.5);
  const limb = (from: P2, ang: P2, l1: number, l2: number, r: [number, number, number], c1: RGB, c2: RGB, lum: number, f: [number, number]) => {
    const joint = polar(from, ang[0], l1 * k), end = polar(joint, ang[1], l2 * k);
    return { end, dots: [...capsule(from, joint, r[0] * k, r[1] * k, take(f[0]), c1, lum), ...capsule(joint, end, r[1] * k, r[2] * k, take(f[1]), c2, lum)] };
  };
  const farArm = limb([sh[0] - 4 * k, sh[1]], o.armFar, 52, 48, [9, 7, 4.5], top, mid, 0.45, [0.05, 0.043]);
  const farLeg = limb(o.hip, o.far, 76, 74, [14, 9.5, 6], bottom, bottom, 0.45, [0.083, 0.072]);
  const trunk = [
    ...capsule(chest, o.hip, 23 * k, 15 * k, take(0.13), mid),
    ...capsule(neck, chest, 11 * k, 23 * k, take(0.09), top),
    ...disc(head, 23 * k, take(0.13), top),
  ];
  const nearLeg = limb(o.hip, o.near, 76, 74, [15.5, 10.5, 6], bottom, bottom, 1, [0.095, 0.082]);
  const nearArm = limb([sh[0] + 3 * k, sh[1]], o.armNear, 52, 48, [10.5, 8, 4.5], top, mid, 1, [0.06, 0.05]);
  const extras = [
    ...capsule(farLeg.end, [farLeg.end[0] + 20 * k, farLeg.end[1] + 2], 6 * k, 4 * k, take(0.022), bottom, 0.45),
    ...capsule(nearLeg.end, [nearLeg.end[0] + 22 * k, nearLeg.end[1] + 2], 7 * k, 4 * k, take(0.028), bottom),
    ...disc(farArm.end, 6.5 * k, take(0.03), mid, 0.45),
    ...disc(nearArm.end, 7.5 * k, n - used, mid),
  ];
  return { dots: [...farArm.dots, ...farLeg.dots, ...trunk, ...nearLeg.dots, ...nearArm.dots, ...extras], hands: [nearArm.end, farArm.end] };
}

// Một người đang đi rồi ngã
function person(t: number): Dot[] {
  const tw = Math.min(t, 3.5), x = 640 + tw * 48, ph = tw * 4.2, stop = 1 - ease((t - 3) / 0.5);
  const fall = clamp((t - 3.5) / 1.05) ** 2.3, flail = Math.sin(Math.PI * Math.min(fall * 1.1, 1));
  const leg = (s: number): P2 => {
    const a = 0.46 * Math.sin(ph + s) * stop + (s ? -0.07 : 0.09) * (1 - stop);
    return [a + flail * (s ? 0.1 : 0.45), a - 0.85 * Math.max(0, Math.cos(ph + s)) ** 2 * stop - flail * 0.5];
  };
  const arm = (s: number): P2 => {
    const a = -0.42 * Math.sin(ph + s) * stop + flail * (s ? 1.6 : 2.3);
    return [a, a + 0.38 * stop + flail * 0.8 + 0.12];
  };
  const { dots } = human({
    hip: [x, 390 - Math.abs(Math.cos(ph)) * 6 * stop], lean: 0.06 * stop, scale: 1,
    near: leg(0), far: leg(Math.PI), armNear: arm(0), armFar: arm(Math.PI),
  }, N, PEARL, ROSE);
  const th = fall * 1.52, ax = x + 8, ay = 540;
  const bounce = t > 4.55 ? Math.abs(Math.sin((t - 4.55) * 14)) * 14 * Math.exp(-(t - 4.55) * 6) : 0;
  return dots.map((d) => {
    const dx = d.x - ax, dy = d.y - ay;
    return { ...d, x: dx * Math.cos(th) - dy * Math.sin(th) + ax, y: Math.min(dx * Math.sin(th) + dy * Math.cos(th) + ay - bounce, 550) };
  });
}

// ---------- khung video ----------
export const VIDEO: Rect = { x: 700, y: 66, w: 300, h: 532 };
function videoFrame(t: number): Dot[] {
  const loop = (pad: number, n: number, c: RGB, speed: number, size: number) => {
    const r = rect(VIDEO.x - pad, VIDEO.y - pad, VIDEO.w + 2 * pad, VIDEO.h + 2 * pad);
    return path(r, n, c, 1, size, true).map((d, i) => ({ ...d, a: 0.3 + 0.7 * Math.max(0, Math.cos((i / n) * 6 * Math.PI - t * speed)) ** 3 }));
  };
  return [...loop(14, 640, PEARL, 4, 1), ...loop(30, 440, AZURE, -3, 0.85), ...loop(48, 320, VIOLET, 2, 0.7)];
}

// ---------- camera công nghiệp và băng chuyền ----------
// hộp vẽ 3 mặt cho có khối
function carton(x: number, y: number, c: RGB, n: number): Dot[] {
  const w = 82, h = 58, d = 20, face = Math.round(n * 0.5), top = Math.round(n * 0.27);
  return [
    ...path(rect(x, y, w, h), face, c, 1, 1, true),
    ...path([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], top, c, 0.85, 0.9),
    ...path([[x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], n - face - top, c, 0.6, 0.9),
  ];
}
function machine(t: number): Dot[] {
  const eye: P2 = [880, 262];
  const body = [
    ...path(rect(808, 160, 144, 70), 150, STEEL, 1, 1, true), ...path(rect(818, 170, 124, 50), 100, STEEL, 0.45, 0.8, true),
    ...path([[808, 160], [826, 144], [970, 144], [952, 160]], 60, STEEL, 0.8, 0.9),
    ...path([[970, 144], [970, 214], [952, 230]], 40, STEEL, 0.6, 0.9),
    ...capsule([880, 232], [880, 258], 30, 24, 90, ICE),
    ...disc(eye, 17, 70, AZURE), ...disc(eye, 7, 20, ICE),
    ...path([[970, 180], [1190, 180], [1190, 540]], 130, STEEL, 0.7, 0.9),
  ];
  // chùm sáng là những hạt liên tục chảy xuống
  const beam = Array.from({ length: 260 }, (_, i): Dot => {
    const u = frac(i * 0.618034 + t * 0.45), v = frac(i * 0.754878) * 2 - 1;
    return { x: eye[0] + v * u * 118, y: 276 + u * 205, c: blend(ICE, AZURE, u), a: (0.25 + 0.6 * (1 - Math.abs(v))) * Math.sin(u * Math.PI), r: 0.7 };
  });
  const sy = 430 + Math.sin(t * 2.6) * 55, half = ((sy - 276) / 205) * 112;
  const scan = path([[880 - half, sy], [880 + half, sy]], 70, MINT, 1, 1.1);
  const bad = 640 + t * 70, good = 975 + t * 36, mark = bad + 41 > 815 ? RED : PEARL;
  const belt = [...path([[600, 540], [1185, 540]], 90, VIOLET), ...path([[600, 578], [1185, 578]], 70, VIOLET, 0.6, 0.85)];
  for (let i = 0; i < 6; i++) {
    const cx = 640 + i * 100;
    belt.push(...path(Array.from({ length: 8 }, (_, j): P2 => [cx + Math.cos((j * Math.PI) / 4) * 15, 559 + Math.sin((j * Math.PI) / 4) * 15]), 20, VIOLET, 0.8, 0.85, true));
    belt.push(...path([[cx, 559], [cx + Math.cos(t * 4) * 14, 559 + Math.sin(t * 4) * 14]], 4, ICE));
  }
  const dots = [...body, ...beam, ...scan, ...belt, ...carton(bad, 480, mark, 0), ...carton(good, 480, PEARL, 0)];
  const rest = N - dots.length, half2 = Math.floor(rest / 2);
  return [...dots, ...carton(bad, 480, mark, half2), ...carton(good, 480, PEARL, rest - half2)];
}

// ---------- thầy, trò, ngôi sao và robot ----------
function starShape(c: P2, r: number, n: number, spin: number): Dot[] {
  const pts = Array.from({ length: 10 }, (_, i): P2 => polar(c, (i * Math.PI) / 5 + spin, i % 2 ? r * 0.45 : r));
  const edge = Math.round(n * 0.55);
  return [
    ...path(pts, edge, GOLD, 1, 1.15, true),
    ...disc(c, r * 0.3, Math.round(n * 0.2), PEARL),
    // tia lấp lánh bay quanh
    ...Array.from({ length: n - edge - Math.round(n * 0.2) }, (_, i): Dot => {
      const u = frac(i * 0.618034 + spin * 0.35), q = polar(c, i * 2.39996 + spin * 0.6, r * (1.2 + u * 1.8));
      return { x: q[0], y: q[1], c: GOLD, a: (1 - u) * 0.9, r: 0.65 };
    }),
  ];
}
function teaching(t: number): Dot[] {
  const give = ease((t - 0.6) / 1.3), send = ease((t - 2.8) / 1), joy = ease((t - 3.8) / 0.5), w = Math.sin(t * 7);
  const teacher = human({
    hip: [682, 418], lean: 0.08 + 0.14 * give, scale: 0.86, head: 0.15 * give,
    near: [0.16, 0.04], far: [-0.14, -0.06], armNear: [0.7 + 0.25 * give, 1.5 + 0.2 * give], armFar: [-0.15, 0.15],
  }, 470, PEARL, AMBER);
  const hop = Math.abs(Math.sin((t - 3.8) * 5)) * 16 * joy;
  const up = (a: P2, b: P2): P2 => mix(a, b, joy);
  // đứa trẻ quay mặt về phía thầy nên lật ngang
  const kid = human({
    hip: [850, 462 - hop], lean: 0, scale: 0.54, head: 0,
    near: [0.2, 0.05], far: [-0.2, -0.05],
    armNear: up(mix([0.35, 0.6], [1.15, 1.9], give), [2.5, 2.9]), armFar: up([-0.3, -0.1], [-2.5, -2.9]),
  }, 300, ICE, AZURE);
  const child = kid.dots.map((d) => ({ ...d, x: 1700 - d.x }));
  const caught: P2 = [1700 - kid.hands[0][0], kid.hands[0][1] - 6];
  const rx = 1056, jump = Math.abs(Math.sin((t - 3.8) * 5)) * 22 * joy;
  const p0: P2 = [teacher.hands[0][0] + 16, teacher.hands[0][1] - 16];
  let sp = t < 2.8 ? mix(p0, [caught[0], caught[1] - 16], give) : mix([caught[0], caught[1] - 16], [rx, 462 - jump], send);
  sp = [sp[0], sp[1] - (t < 2.8 ? Math.sin(give * Math.PI) * 75 : Math.sin(send * Math.PI) * 140)];
  const rc = blend(VIOLET, GOLD, joy * 0.75), y = -jump;
  const arm = (s: number, n: number) => {
    const sh: P2 = [rx + s * 60, 440 + y], el: P2 = [rx + s * 88, 478 - 74 * joy + y], hd: P2 = [rx + s * (90 + 20 * w * joy), 512 - 165 * joy + y];
    return [...capsule(sh, el, 11, 9, n / 2 - 10, rc), ...capsule(el, hd, 9, 7, n / 2 - 12, rc), ...disc(hd, 11, 22, ICE)];
  };
  const wheel = (x: number) => [...disc([x, 527 + y], 17, 36, rc), ...disc([x, 527 + y], 5, 8, ICE)];
  const robot = [
    ...path(rect(rx - 40, 364 + y, 80, 50), 74, rc, 1, 1, true), ...path(rect(rx - 30, 373 + y, 60, 30), 42, rc, 0.45, 0.8, true),
    ...disc([rx - 14, 386 + y], 7, 18, ICE), ...disc([rx + 14, 386 + y], 7, 18, ICE),
    ...path([[rx, 364 + y], [rx, 344 + y]], 8, rc), ...disc([rx, 340 + y], 6, 14, MINT, 0.6 + 0.4 * Math.sin(t * 8)),
    ...path(rect(rx - 54, 424 + y, 108, 86), 112, rc, 1, 1, true), ...path(rect(rx - 42, 436 + y, 84, 62), 56, rc, 0.4, 0.8, true),
    ...arm(-1, 90), ...arm(1, 90), ...wheel(rx - 30), ...wheel(rx + 30),
  ];
  const dots = [...teacher.dots, ...child, ...robot];
  return [...dots, ...starShape(sp, 21 + 2 * Math.sin(t * 9), N - dots.length, t)];
}

// ---------- người chụp ảnh ----------
function photographer(t: number): Dot[] {
  const up = ease((t - 0.2) / 1.4), cam: P2 = [724, 372 - up * 108];
  const { dots } = human({
    hip: [682, 404], lean: 0.1 + 0.07 * up, scale: 1, head: 0.12 * up,
    near: [0.5, -0.02], far: [-0.36, -0.3],
    armNear: mix([0.3, 0.9], [0.85, 2.35], up), armFar: mix([0.1, 0.8], [1.2, 2.15], up),
  }, 960, PEARL, ROSE);
  const lens: P2 = [cam[0] + 112, cam[1] + 28];
  const camera = [
    ...path(rect(cam[0], cam[1], 82, 56), 110, ICE, 1, 1, true), ...path(rect(cam[0] + 8, cam[1] + 8, 66, 40), 60, AZURE, 0.6, 0.85, true),
    ...path(rect(cam[0] + 26, cam[1] - 14, 34, 14), 34, ICE, 1, 0.9, true),
    ...capsule([cam[0] + 84, cam[1] + 28], lens, 17, 21, 90, AZURE),
    ...disc(lens, 21, 70, ICE),
  ];
  const all = [...dots, ...camera];
  // vòng khẩu độ xoay trước ống kính
  const spark = Array.from({ length: N - all.length }, (_, i): Dot => {
    const n = N - all.length, a = (i / n) * 2 * Math.PI + t * 1.6, r = 30 + (i % 3) * 9;
    return { x: lens[0] + Math.cos(a) * r * 0.55, y: lens[1] + Math.sin(a) * r, c: GOLD, a: up * (0.2 + 0.8 * Math.max(0, Math.cos(a * 3)) ** 4), r: 0.7 };
  });
  // đứng lệch trái để chừa chỗ cho ảnh
  return [...all, ...spark].map((d) => ({ ...d, x: d.x - 360 }));
}

// ba tấm ảnh hiện dần bên cạnh người chụp, mỗi lần một cú flash
export const PHOTOS: Rect[] = [
  { x: 590, y: 190, w: 240, h: 360 },
  { x: 860, y: 110, w: 345, h: 230 },
  { x: 860, y: 366, w: 345, h: 230 },
];
export const FLASHES = [40.2, 41.6, 43];
export const TEXT_AT = 49; // drone bắt đầu xếp câu kết
export const END = 54.5; // rồi mới hạ xuống
export const LAST_LINES = ["And I am still", "learning to see."];
export const TEXT_FONT = '500 116px "EB Garamond", Georgia, serif';

// chấm đều các điểm bên trong nét chữ để drone đứng vào
function lettering(): Dot[] {
  const cv = document.createElement("canvas");
  cv.width = 1280; cv.height = 720;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  g.font = TEXT_FONT;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#fff";
  LAST_LINES.forEach((l, i) => g.fillText(l, 640, 195 + i * 138));
  const px = g.getImageData(0, 0, 1280, 720).data;
  const sample = (step: number) => {
    const out: P2[] = [];
    for (let row = 0, y = 90; y < 440; y += step * 0.87, row++) {
      for (let x = 100 + (row % 2) * step * 0.5; x < 1180; x += step) {
        if (px[(Math.round(y) * 1280 + Math.round(x)) * 4 + 3] > 110) out.push([x, y]);
      }
    }
    return out;
  };
  let lo = 1.5, hi = 14;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (sample(mid).length > N) lo = mid;
    else hi = mid;
  }
  const pts = sample(hi);
  return Array.from({ length: N }, (_, i) => {
    const [x, y] = pts[i % pts.length] ?? [640, 260];
    return { x, y, c: blend(PEARL, AMBER, clamp((y - 140) / 260)), a: i < pts.length ? 0.95 : 0.2, r: 0.68 };
  });
}
export const CHAPTERS = [
  { t: 0, label: "The fall" }, { t: 10, label: "Demo" }, { t: 21.5, label: "Engineering" }, { t: 28.5, label: "Teaching" },
  { t: 37.5, label: "Photography" }, { t: TEXT_AT, label: "Finale" },
];

const BASE_SCENES: Scene[] = [
  { t0: 1, m: 3, focus: [870, 560], fn: person },
  { t0: 10, m: 1.8, focus: [850, 400], fn: videoFrame },
  { t0: 21.5, m: 1.8, focus: [900, 620], fn: machine },
  { t0: 28.5, m: 1.8, focus: [895, 500], fn: teaching },
  { t0: 37.5, m: 1.8, focus: [420, 420], fn: photographer },
];

const TEXT_FOCUS: P2 = [640, 900];
const SCENES: Scene[] = [...BASE_SCENES, { t0: TEXT_AT, m: 2, focus: TEXT_FOCUS, fn: () => [] }];

export function focusAt(t: number): P2 {
  let i = 0;
  while (i < SCENES.length - 1 && t >= SCENES[i + 1].t0) i++;
  const prev = SCENES[Math.max(0, i - 1)].focus;
  return mix(prev, SCENES[i].focus, ease((t - SCENES[i].t0) / SCENES[i].m));
}

export function createShow() {
  // nét chữ phụ thuộc phông đã tải nên tính mỗi lần tạo màn diễn
  const words = lettering();
  SCENES[SCENES.length - 1].fn = () => words;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const COLS = 50, ROWS = N / COLS;
  const grid = (jit: number): V3[] => Array.from({ length: N }, (_, i) => [
    -12 + (i % COLS) * (24 / (COLS - 1)) + (rnd() - 0.5) * jit, 0, 11 + Math.floor(i / COLS) * (19 / (ROWS - 1)) + (rnd() - 0.5) * jit,
  ]);
  const G0 = grid(0.15), G1 = grid(0.9);
  const dl = Array.from({ length: N }, rnd), sw = dl.map(() => rnd() * 7), depth = dl.map(() => rnd() - 0.5);
  const fdur = dl.map(() => 6 + rnd() * 2.6), fdl = dl.map(() => rnd() * 2.2);
  const world = (x: number, y: number, z: number): V3 => [((x - 640) * z) / F, 1.6 + ((HY - y) * z) / F, z];
  const screen = ([x, y, z]: V3): P2 => [640 + (F * x) / z, HY - (F * (y - 1.6)) / z];
  const rank = (p: P2[]) => p.map((_, i) => i).sort((a, b) => p[a][0] + p[a][1] * 0.3 - p[b][0] - p[b][1] * 0.3);
  const home = G0.map(screen);

  // ghép drone với vị trí gần nhau để đường bay không rối
  let prevS = home, prevC: RGB[] = G0.map(() => PEARL), prevW = G0;
  const states = SCENES.map((s, i) => {
    const from = rank(prevS), to = rank(s.fn(0).map((d): P2 => [d.x, d.y])), perm = new Array<number>(N);
    from.forEach((d, k) => (perm[d] = to[k]));
    const state = { perm, fw: prevW, fc: prevC };
    const next = i + 1 < SCENES.length ? SCENES[i + 1].t0 : END;
    const last = s.fn(next - s.t0 - s.m);
    prevS = perm.map((k): P2 => [last[k].x, last[k].y]);
    prevC = perm.map((k) => last[k].c);
    prevW = prevS.map(([x, y]) => world(x, y, Z));
    return state;
  });
  const endW = prevW, endC = prevC;

  return function at(t: number): Drone[] {
    let i = -1;
    while (i < SCENES.length - 1 && t >= SCENES[i + 1].t0) i++;
    const s = i >= 0 && t < END ? SCENES[i] : null;
    const frame = s ? s.fn(Math.max(0, t - s.t0 - s.m)) : null;
    const out: Drone[] = new Array(N);
    for (let d = 0; d < N; d++) {
      let p: V3, lit = 1, r = 1, c: RGB = PEARL, bob = 1;
      if (t >= END) {
        // rơi chậm như tuyết
        const u = clamp((t - END - fdl[d]) / fdur[d]), h = ease(u), a = Math.sin(Math.PI * u), e = endW[d], g = G1[d];
        p = [e[0] + (g[0] - e[0]) * h + Math.sin((t - END) * 0.9 + sw[d]) * a * 1.5, e[1] * (1 - h ** 0.9),
          e[2] + (g[2] - e[2]) * h + Math.cos((t - END) * 0.7 + sw[d]) * a];
        lit = 0.8 - u * 0.45; r = 0.9; c = endC[d]; bob = 1 - u;
      } else if (!s || !frame) {
        p = G0[d]; lit = 0.25; r = 0.8; bob = 0;
      } else {
        const st = states[i], k = ease((t - s.t0 - dl[d] * s.m * 0.3) / (s.m * 0.7));
        const dot = frame[st.perm[d]], to = world(dot.x, dot.y, Z + depth[d] * 0.5), f = st.fw[d];
        // đang đổi đội hình thì xoáy nhẹ
        const swirl = Math.sin(k * Math.PI);
        p = [f[0] + (to[0] - f[0]) * k + Math.cos(sw[d] + k * 4) * swirl * 0.7,
          f[1] + (to[1] - f[1]) * k + Math.sin(sw[d] + k * 4) * swirl * 0.55,
          f[2] + (to[2] - f[2]) * k];
        c = blend(st.fc[d], dot.c, k);
        lit = (i === 0 ? 0.25 + (dot.a - 0.25) * k : 1 + (dot.a - 1) * k);
        r = 0.8 + (dot.r - 0.8) * k;
        if (i === SCENES.length - 1) {
          // câu kết: bay tới trong bóng tối rồi sáng dần từ trái sang phải
          const on = t - s.t0 - s.m - clamp((dot.x - 250) / 780) * 0.7;
          lit *= 1 - k * 0.85 * (1 - ease(on / 0.3));
          r *= 1 + Math.exp(-(((on - 0.15) / 0.14) ** 2)) * 0.9;
        }
      }
      const [x, y] = screen([p[0] + Math.sin(t * 1.7 + sw[d]) * 0.012 * bob, p[1] + Math.sin(t * 2.3 + sw[d] * 2) * 0.018 * bob, p[2]]);
      // dải sáng lướt qua đội hình
      const sheen = Math.max(0, Math.sin(x * 0.012 + y * 0.018 - t * 2.4)) ** 12;
      out[d] = { x, y, z: p[2], alt: Math.max(p[1], 0), r, c, lit: lit * (0.86 + 0.14 * Math.sin(t * 3 + sw[d] * 3)) + sheen * 0.5 * lit };
    }
    return out;
  };
}
