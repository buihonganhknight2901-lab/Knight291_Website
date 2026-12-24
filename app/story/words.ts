// Đội drone thứ hai chuyên xếp chữ. Vị trí là hàm của thời gian nên tua ngược vẫn đúng.
import { ease } from "./engine";

type Line = { text: string; size: number; gap?: number };
export type Card = { id: string; from: number; to: number; y: number; lines: Line[] };

const T = (text: string): Line => ({ text, size: 54 });
const S = (text: string): Line => ({ text, size: 30, gap: 14 });

export const INTRO: Card = {
  id: "intro", from: -99, to: 0.3, y: 150,
  lines: [{ text: "Bùi Hồng Anh", size: 96 }, { text: "Photographer", size: 30, gap: 18 }],
};
export const CARDS: Card[] = [
  INTRO,
  { id: "walk", from: 2.6, to: 7.2, y: 215, lines: [T("A man"), T("is walking."), S("Just another quiet day.")] },
  { id: "fall", from: 7.5, to: 10.8, y: 215, lines: [T("Did he fall,"), T("or just lie down?"), S("One frame can't tell.")] },
  { id: "video", from: 11.1, to: 21, y: 200, lines: [T("Sometimes"), T("the machine takes"), T("lying down"), T("for a fall.")] },
  { id: "vision", from: 22, to: 28.4, y: 200, lines: [T("By day,"), T("I teach machines"), T("to see the world.")] },
  { id: "teach", from: 29, to: 37.4, y: 200, lines: [T("By evening,"), T("I pass that spark"), T("to young eyes.")] },
  { id: "photo", from: 38, to: 48.8, y: 62, lines: [T("When the city"), T("lights up,"), T("I wait for light.")] },
];

export const TITLE_FONT = '600 54px "EB Garamond", Georgia, serif';
export const SUB_FONT = '600 30px "Be Vietnam Pro", system-ui, sans-serif';
const font = (size: number) => (size > 40 ? `600 ${size}px "EB Garamond", Georgia, serif` : `600 ${size}px "Be Vietnam Pro", system-ui, sans-serif`);

// điểm của một thẻ chữ, tính từ mép trái và mép trên; cx là tâm của dòng chứa nó
type Point = { x: number; y: number; cx: number; big: boolean };
export type Block = { card: Card; points: Point[]; width: number };

function sample(card: Card): Block {
  const cv = document.createElement("canvas");
  cv.width = 800; cv.height = 340;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  const points: Point[] = [];
  let top = 0, width = 0;
  for (const line of card.lines) {
    top += line.gap ?? 0;
    const h = Math.ceil(line.size * 1.4);
    g.clearRect(0, 0, 800, 340);
    g.font = font(line.size);
    g.textBaseline = "middle";
    g.fillStyle = "#fff";
    g.fillText(line.text, 4, h / 2);
    const w = Math.ceil(g.measureText(line.text).width) + 8;
    width = Math.max(width, w);
    const px = g.getImageData(0, 0, 800, h).data;
    const big = line.size > 40, step = big ? line.size * 0.052 : line.size * 0.066;
    for (let row = 0, y = 1; y < h; y += step * 0.9, row++) {
      for (let x = (row % 2) * step * 0.5; x < w; x += step) {
        if (px[(Math.floor(y) * 800 + Math.floor(x)) * 4 + 3] > 105) points.push({ x, y: top + y, cx: w / 2, big });
      }
    }
    top += line.size * 1.12;
  }
  // xếp theo chiều ngang để drone bay thành đợt từ trái sang phải
  points.sort((a, b) => a.x - b.x);
  return { card, points, width };
}
export const buildBlocks = () => CARDS.map(sample);

export type Letter = { x: number; y: number; a: number; r: number; spark: number };
const DIM = 0.14; // độ sáng khi đang bay đổi trang
// Đặt thẻ lên màn hình: trả về điểm thứ i (lặp lại nếu thẻ ít chữ hơn đội bay)
export type Place = (b: Block, p: Point) => [number, number];

const hash = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

export function lettersAt(blocks: Block[], t: number, intro: number, place: Place, floor: number): Letter[] {
  let c = 0;
  while (c < blocks.length - 1 && t >= blocks[c + 1].card.from) c++;
  const count = Math.max(...blocks.map((b) => b.points.length));
  const out: Letter[] = [];
  // chỗ drone trôi đến sau khi thẻ tan
  const loose = (b: Block, i: number): [number, number, number] => {
    const [x, y] = place(b, b.points[i % b.points.length]);
    return [x + (hash(i, 1) - 0.5) * 220, y + (hash(i, 2) - 0.5) * 160, 0];
  };
  for (let i = 0; i < count; i++) {
    const b = blocks[c], used = i < b.points.length, p = b.points[i % b.points.length];
    const [tx, ty] = place(b, p);
    // ba nhịp: tắt mờ và xoáy bay tới, chờ trong bóng tối, rồi sáng lên từ trái sang phải
    const local = c === 0 ? intro : t - b.card.from;
    const k = ease((local - hash(i, 3) * 0.25) / (c === 0 ? 1.4 : 0.9));
    const on = local - (c === 0 ? 1.7 : 1.15) - (p.x / b.width) * 0.6;
    const light = ease(on / 0.25);
    const from: [number, number, number] = c === 0 ? [tx + (hash(i, 4) - 0.5) * 500, floor + hash(i, 5) * 60, 0] : loose(blocks[c - 1], i);
    const gone = ease((t - b.card.to - hash(i, 6) * 0.3) / 0.6), away = loose(b, i);
    const swirl = Math.sin(k * Math.PI) * 80, turn = hash(i, 7) * 6.28 + k * 6;
    let x = from[0] + (tx - from[0]) * k + Math.cos(turn) * swirl;
    let y = from[1] + (ty - from[1]) * k + Math.sin(turn) * swirl * 0.6;
    x += (away[0] - x) * gone;
    y += (away[1] - y) * gone;
    const shown = used ? DIM + (1 - DIM) * light : DIM * (1 - light);
    // giữa hai trang đội chữ chỉ mờ đi; sau trang cuối thì tắt hẳn
    const rest = c === blocks.length - 1 ? 0 : DIM;
    const spark = used ? Math.exp(-(((on - 0.15) / 0.13) ** 2)) : 0;
    out.push({ x, y, a: shown + (rest - shown) * gone, r: (p.big ? 1 : 0.72) * (1 + spark * 0.35 * (1 - gone)), spark: spark * (1 - gone) });
  }
  return out;
}
