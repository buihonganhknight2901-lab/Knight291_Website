"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CHAPTERS, END, FLASHES, LAST_LINES, PHOTOS, TEXT_AT, TEXT_FONT, VIDEO, createShow, ease, focusAt } from "./engine";
import { CARDS, SUB_FONT, TITLE_FONT, buildBlocks, lettersAt, type Block } from "./words";
import { createParticles, drawBoxes, drawCard, turn } from "./fx";
import "./story.css";

// đường dẫn tương đối: chạy đúng cả ở máy lẫn GitHub Pages
// hệ số tốc độ của cả màn diễn, nhỏ hơn thì chậm hơn
const SPEED = 0.7;
const PHOTO_FILES = [1, 2, 3].map((i) => `anh/0${i}.jpg`);
// đoạn 9 giây đã cắt sẵn (và cắt khung dọc) từ video gốc, chỉ vài trăm KB nên hiện ngay
const CLIP_FROM = 0, CLIP_TO = 9, CLIP_AT = 11.8;
const CHARTS = ["fall-confusion-matrix.png", "fall-overlap.png"];

// bản chữ ẩn cho trình đọc màn hình; chữ nhìn thấy do drone xếp
const spoken = CARDS.map((c) => c.lines.map((l) => l.text).join(" "));

export default function StoryShow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const sparks = useRef<HTMLCanvasElement>(null);
  const pointer = useRef(0);
  const [inApp, setInApp] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const ending = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const clock = useRef({ t: 0, playing: false, rewind: false });
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [music, setMusic] = useState(false);
  const [chapter, setChapter] = useState(0);

  const start = () => {
    clock.current = { t: 0, playing: true, rewind: false };
    setStarted(true);
    setPaused(false);
    const a = audio.current;
    if (a) { a.currentTime = 0; a.volume = 0.75; a.play().catch(() => {}); }
    // mở khoá video ngay trong lần bấm, để điện thoại cho phép vẽ khung hình sau này
    const v = video.current;
    if (v) v.play().then(() => v.pause()).catch(() => {});
  };

  const toggle = useCallback(() => {
    const c = clock.current;
    c.playing = !c.playing;
    setPaused(!c.playing);
    if (c.playing) audio.current?.play().catch(() => {});
    else audio.current?.pause();
  }, []);

  const jump = useCallback((i: number) => {
    clock.current.t = CHAPTERS[Math.min(CHAPTERS.length - 1, Math.max(0, i))].t;
  }, []);

  useEffect(() => {
    const el = audio.current;
    // tệp có thể tải xong trước khi React gắn sự kiện
    if (el && el.readyState > 0) setMusic(true);
  }, []);

  // trình duyệt nằm trong Facebook, Instagram, Zalo: gợi ý mở ngoài cho mượt
  useEffect(() => { setInApp(/FBAN|FBAV|FB_IAB|Instagram|Zalo/i.test(navigator.userAgent)); }, []);

  useEffect(() => {
    if (!started) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); toggle(); }
      const now = CHAPTERS.filter((c) => c.t <= clock.current.t + 0.1).length - 1;
      if (e.key === "ArrowRight") jump(now + 1);
      if (e.key === "ArrowLeft") jump(now - 1);
    };
    const release = () => { clock.current.rewind = false; };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [started, toggle, jump]);

  useEffect(() => {
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    let show = createShow();
    const phone = window.matchMedia("(pointer: coarse)").matches;
    const inside = /FBAN|FBAV|FB_IAB|Instagram|Zalo/i.test(navigator.userAgent);
    const particles = sparks.current ? createParticles(sparks.current, inside ? 20 : phone ? 32 : 72) : null;
    const onMove = (e: PointerEvent) => { pointer.current = e.clientX / window.innerWidth - 0.5; };
    window.addEventListener("pointermove", onMove);
    const charts = CHARTS.map((src) => { const im = new Image(); im.src = src; return im; });
    let blocks = buildBlocks();
    const born = performance.now();
    let alive = true;
    // dựng lại khi phông chữ đã về để câu kết đúng nét
    Promise.all([TEXT_FONT, TITLE_FONT, SUB_FONT].map((f) => document.fonts.load(f, "Bùi Hồng Anh")))
      .then(() => { if (alive) { show = createShow(); blocks = buildBlocks(); } })
      .catch(() => {});
    const still = document.createElement("canvas");
    still.width = still.height = 1;
    const images = PHOTO_FILES.map((src) => { const im = new Image(); im.src = src; return im; });
    const sprites = new Map<string, HTMLCanvasElement>();
    const glow = (c: number[]) => {
      const key = c.map((v) => Math.round(v / 16) * 16).join(",");
      let s = sprites.get(key);
      if (!s) {
        s = document.createElement("canvas");
        s.width = s.height = 64;
        const x = s.getContext("2d")!;
        const r = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        r.addColorStop(0, "rgba(255,255,255,1)");
        r.addColorStop(0.12, `rgba(${key},1)`);
        r.addColorStop(0.3, `rgba(${key},.28)`);
        r.addColorStop(1, `rgba(${key},0)`);
        x.fillStyle = r;
        x.fillRect(0, 0, 64, 64);
        sprites.set(key, s);
      }
      return s;
    };
    const stars = Array.from({ length: 420 }, (_, i) => [(i * 0.6180339) % 1, (i * 0.7548776) % 1, ((i * 0.5698) % 1) ** 3]);

    let W = 0, H = 0, frame = 0, last = performance.now(), shown = -1;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const c = clock.current;
      if (c.rewind) c.t = Math.max(0, c.t - dt * 2);
      else if (c.playing) c.t += dt * SPEED;
      const t = c.t;

      // khung nhìn: màn ngang hiện trọn sân khấu, màn dọc phóng vào hình đang diễn
      const portrait = W / H < 1;
      const [cx, fw] = focusAt(t);
      const s = portrait ? Math.min(W / fw, (H * 0.58) / 600) : Math.min(W / 1280, H / 720);
      const ox = portrait ? W / 2 - cx * s : (W - 1280 * s) / 2;
      const oy = portrait ? H * 0.6 - 345 * s : (H - 720 * s) / 2;
      const X = (x: number) => ox + x * s, Y = (y: number) => oy + y * s;
      cv.parentElement!.style.setProperty("--s", String(s));
      cv.parentElement!.style.setProperty("--ox", `${ox}px`);
      cv.parentElement!.style.setProperty("--oy", `${oy}px`);

      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      const sky = g.createLinearGradient(0, 0, 0, Y(560));
      sky.addColorStop(0, "#04060f");
      sky.addColorStop(1, "#121a38");
      g.fillStyle = sky;
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#fff";
      for (const [a, b, m] of stars) {
        g.globalAlpha = 0.12 + m * 0.7 * (0.8 + 0.2 * Math.sin(now / 700 + a * 40));
        g.fillRect(a * W, b * Math.max(0, Y(520)), 1.2, 1.2);
      }
      g.globalAlpha = 1;
      g.fillStyle = "#080b14";
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, Y(536) - (14 * Math.sin(x / s / 190) + 9 * Math.sin(x / s / 57)) * s);
      g.lineTo(W, H);
      g.fill();
      g.strokeStyle = "rgba(90,120,190,.16)";
      g.lineWidth = 1;
      g.beginPath();
      for (const z of [9, 11, 14, 18, 23, 30, 42]) {
        const y = Y(540 + 1440 / z);
        g.moveTo(0, y); g.lineTo(W, y);
      }
      for (let x = -40; x <= 40; x += 4) {
        g.moveTo(X(640 + (900 * x) / 8), Y(720)); g.lineTo(X(640 + (900 * x) / 60), Y(564));
      }
      g.stroke();

      // video demo trong khung drone
      const v = video.current;
      const va = ease((t - 11.6) / 0.7) * (1 - ease((t - 21) / 0.5));
      if (v) {
        if (va > 0) {
          const want = Math.min(CLIP_TO, CLIP_FROM + Math.max(0, t - CLIP_AT));
          if (Math.abs(v.currentTime - want) > 1.2 && !v.seeking) v.currentTime = want;
          v.playbackRate = SPEED;
          if (c.playing && !c.rewind && want < CLIP_TO) { if (v.paused) v.play().catch(() => {}); }
          else v.pause();
          // giữ lại khung hình gần nhất để khung không bị trống lúc video đang tua
          if (v.readyState >= 2) {
            if (still.width !== v.videoWidth) { still.width = v.videoWidth; still.height = v.videoHeight; }
            still.getContext("2d")!.drawImage(v, 0, 0);
          }
          if (still.width > 1) {
            g.globalAlpha = va;
            g.drawImage(still, X(VIDEO.x), Y(VIDEO.y), VIDEO.w * s, VIDEO.h * s);
          }
        } else v.pause();
      }

      // hai ma trận của bài toán té ngã. Màn ngang: đứng cạnh video ngay từ đầu.
      // Màn dọc: không đủ chỗ cạnh nhau nên trượt lên che video ở nửa sau cảnh
      const cw = Math.min(300, W - 40), ch0 = cw * (1155 / 1194), ow = Math.min(440, W - 16), oh = ow * (1353 / 2984);
      const fitTall = Math.min(1, (H - 76 - Math.max(226, H * 0.29)) / (ch0 + 10 + oh));
      const top = Math.max(226, H * 0.29);
      const chartBox = portrait
        ? [
          { x: (W - cw * fitTall) / 2, y: top, w: cw * fitTall, h: ch0 * fitTall },
          { x: (W - ow * fitTall) / 2, y: top + (ch0 + 10) * fitTall, w: ow * fitTall, h: oh * fitTall },
        ]
        : [
          { x: X(368), y: Y(62), w: 272 * s, h: 263 * s },
          { x: X(350), y: Y(352), w: 300 * s, h: 136 * s },
        ];
      charts.forEach((im, i) => {
        const t0 = (portrait ? 16 : 12.6) + i * 0.8;
        const a = ease((t - t0) / 0.7) * (1 - ease((t - 21) / 0.5));
        if (a <= 0 || !im.complete || !im.naturalWidth) return;
        const b = chartBox[i], y = b.y + (1 - a) * 40 + Math.sin(t * 1.2 + i * 2) * 3, pad = Math.max(3, 5 * s);
        g.globalAlpha = a;
        g.shadowColor = "rgba(120,170,255,.75)";
        g.shadowBlur = 24;
        g.fillStyle = "#fff";
        g.fillRect(b.x - pad, y - pad, b.w + 2 * pad, b.h + 2 * pad);
        g.shadowBlur = 0;
        g.drawImage(im, b.x, y, b.w, b.h);
      });
      g.globalAlpha = 1;

      // ba tấm ảnh hiện dần theo từng cú flash rồi ở lại cạnh người chụp.
      // Màn dọc: ảnh đứng bên trái, hai ảnh ngang xếp chồng bên phải, phía trên người chụp
      const gap = 8, side = 40;
      // hàng ảnh dừng phía trên máy ảnh của người đang chụp
      const fit = ((Y(235) - 204) / 1.5 - 2.82) / 0.4706 + gap;
      const row = Math.max(180, Math.min(W - 2 * side, 340, fit)), left = (W - row) / 2;
      const wide = (1.5 * (row - gap) - gap) / (1.5 + 4 / 3), tall = row - gap - wide;
      const stacked = [
        { x: left, y: 204, w: tall, h: tall * 1.5 },
        { x: left + tall + gap, y: 204, w: wide, h: wide / 1.5 },
        { x: left + tall + gap, y: 204 + wide / 1.5 + gap, w: wide, h: wide / 1.5 },
      ];
      PHOTOS.forEach((r, i) => {
        const t0 = FLASHES[i];
        const a = ease((t - t0) / 0.25) * (1 - ease((t - TEXT_AT + 0.2) / 0.8));
        const im = images[i];
        if (a <= 0 || !im.complete || !im.naturalWidth) return;
        const to = portrait ? stacked[i] : { x: X(r.x), y: Y(r.y), w: r.w * s, h: r.h * s };
        // cắt giữa để khớp khung mà không méo
        const k = Math.max(to.w / im.naturalWidth, to.h / im.naturalHeight);
        const sw = to.w / k, sh = to.h / k, pad = Math.max(3, 6 * s);
        const come = ease((t - t0) / 1.1);
        const angle = (1 - come) * (i % 2 ? -1.35 : 1.35) + Math.sin(t * 0.9 + i * 2) * 0.16 + pointer.current * 0.35;
        const lift = { x: to.x, y: to.y + (1 - come) * 60 + Math.sin(t * 1.3 + i) * 4, w: to.w, h: to.h };
        g.globalAlpha = a;
        g.shadowColor = "rgba(120,170,255,.75)";
        g.shadowBlur = 26;
        drawCard(g, im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, lift, angle, pad);
        g.shadowBlur = 0;
      });

      // drone, vệt bay và bóng sáng trên mặt đất
      g.globalCompositeOperation = "lighter";
      const view = { X, Y, s, W, H };
      const yaw = t < TEXT_AT ? Math.sin(t * 0.55) * 0.2 + pointer.current * 0.5 : 0;
      const before = turn(show(Math.max(0, t - 0.07)), cx, yaw);
      const drones = turn(show(t), cx, yaw);
      particles?.(drones, before, view, t, now / 1000, yaw);
      for (let i = 0; i < drones.length; i++) {
        const d = drones[i], q = before[i];
        const k = 18 / d.z, x = X(d.x), y = Y(d.y), lit = Math.min(1, d.lit);
        const moved = Math.hypot(d.x - q.x, d.y - q.y);
        if (moved > 3) {
          g.globalAlpha = Math.min(0.5, moved / 40) * lit;
          g.strokeStyle = `rgb(${d.c[0] | 0},${d.c[1] | 0},${d.c[2] | 0})`;
          g.lineWidth = 1.6 * s * d.r;
          g.beginPath();
          g.moveTo(X(q.x), Y(q.y));
          g.lineTo(x, y);
          g.stroke();
        }
        const size = 12 * d.r * k * Math.max(s, 0.55);
        const sprite = glow(d.c);
        g.globalAlpha = lit;
        g.drawImage(sprite, x - size / 2, y - size / 2, size, size);
        // quầng sáng rộng cho một phần drone, tạo cảm giác phát quang
        if (i % 7 === 0) {
          g.globalAlpha = lit * 0.13;
          g.drawImage(sprite, x - size * 2.2, y - size * 2.2, size * 4.4, size * 4.4);
        }
        if (i % 9 === 0) {
          g.globalAlpha = (0.3 / (1 + d.alt * 0.25)) * lit;
          g.drawImage(sprite, x - 14 * k * s, Y(540 + 1440 / d.z) - 3 * s, 28 * k * s, 6 * s);
        }
      }

      drawBoxes(g, t, drones, view);
      g.globalCompositeOperation = "lighter";
      if (t > END) {
        g.fillStyle = "#cfd8ef";
        for (let i = 0; i < 180; i++) {
          const [a, b] = stars[i], z = 0.4 + ((i * 0.37) % 1) * 1.2;
          g.globalAlpha = ease((t - END) / 3) * z * 0.45;
          g.beginPath();
          g.arc((a * W + Math.sin(t * 0.8 + i) * 18 + W) % W, (b * H + (t - END) * 22 * z) % H, z * 1.3, 0, 7);
          g.fill();
        }
      }
      const flash = Math.max(...FLASHES.map((f) => Math.exp(-(((t - f) / 0.12) ** 2))));
      if (flash > 0.02) {
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = flash * 0.35;
        g.fillStyle = "#fff";
        g.fillRect(0, 0, W, H);
      }

      // chữ xếp bằng drone: màn ngang đặt bên trái sân khấu, màn dọc canh giữa phía trên
      const place = (bl: Block, p: Block["points"][number]): [number, number] => {
        const centred = bl.card.id === "intro";
        if (portrait) {
          // đoạn có video và ảnh cần chữ nhỏ hơn để không đè lên
          const small = bl.card.id === "video" || bl.card.id === "photo" ? 0.6 : 1;
          const k = Math.min(1, (W - 28) / bl.width) * small;
          return [W / 2 + (p.x - p.cx) * k, (centred ? H * 0.16 : 72) + p.y * k];
        }
        return [centred ? X(640) + (p.x - p.cx) * s : X(70 + p.x), Y(bl.card.y + p.y)];
      };
      const letters = lettersAt(blocks, t, (now - born) / 1000, place, Y(640));
      const dot = (portrait ? 1.9 : Math.max(1.5, 3 * s));
      g.globalCompositeOperation = "lighter";
      const halo = glow([255, 214, 170]);
      g.fillStyle = "#fff1dc";
      for (let i = 0; i < letters.length; i++) {
        const l = letters[i];
        if (l.a <= 0.02) continue;
        const size = dot * l.r;
        g.globalAlpha = Math.min(1, l.a) * (0.88 + 0.12 * Math.sin(now / 260 + i));
        g.fillRect(l.x - size / 2, l.y - size / 2, size, size);
        if (i % 8 === 0) {
          g.globalAlpha = l.a * (0.2 + l.spark * 0.12);
          g.drawImage(halo, l.x - size * 4, l.y - size * 4, size * 8, size * 8);
        }
      }
      if (ending.current) {
        const a = ease((t - TEXT_AT - 4.5) / 0.7);
        ending.current.style.opacity = String(a);
        ending.current.style.visibility = a > 0 ? "visible" : "hidden";
      }
      if (hint.current) hint.current.style.opacity = String(ease((t - 8.8) / 0.4) * (1 - ease((t - 13) / 0.5)));
      const ch = CHAPTERS.filter((x) => x.t <= t + 0.05).length - 1;
      if (ch !== shown) { shown = ch; setChapter(ch); }
      if (audio.current) audio.current.volume = 0.75 * (1 - ease((t - END - 9) / 7));
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => { alive = false; cancelAnimationFrame(frame); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove); };
  }, []);

  return (
    <main lang="vi" className="story">
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@500;600&display=swap" />
      <canvas
        ref={canvas}
        aria-label="Màn trình diễn drone kể chuyện về Bùi Hồng Anh"
        onPointerDown={() => { if (started) clock.current.rewind = true; }}
        onContextMenu={(e) => e.preventDefault()}
      />
      <canvas ref={sparks} className="story-sparks" aria-hidden="true" />
      <video ref={video} src="fall-clip.mp4" muted playsInline preload="auto" aria-hidden="true" style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />
      <audio ref={audio} muted={muted} preload="auto" onLoadedMetadata={() => setMusic(true)}>
        <source src="nhac.mp3" type="audio/mpeg" />
        {/* tệp mp4 cũng được: chỉ phát phần tiếng */}
        <source src="nhac.mp4" type="audio/mp4" />
      </audio>

      <header className="story-top">
        <b>Bùi Hồng Anh</b>
        <nav>
          {started && <button type="button" onClick={toggle}>{paused ? "Tiếp tục" : "Tạm dừng"}</button>}
          {music && <button type="button" onClick={() => setMuted((m) => !m)} aria-pressed={!muted}>{muted ? "Bật tiếng" : "Tắt tiếng"}</button>}
          <Link href="/ho-so/">Hồ sơ</Link>
        </nav>
      </header>

      {inApp && !started && <p className="story-inapp">Muốn xem mượt nhất: bấm ⋯ rồi chọn “Mở bằng trình duyệt”</p>}

      <div className="story-spoken">
        {spoken.map((x) => <p key={x}>{x}</p>)}
        <p>{LAST_LINES.join(" ")}</p>
      </div>
      <div className="story-end" ref={ending}>
        <a href="mailto:buihonganhknight2901@gmail.com">buihonganhknight2901@gmail.com</a>
        <p>
          <button type="button" onClick={start}>Xem lại</button>
          <Link href="/ho-so/">Hồ sơ</Link>
        </p>
      </div>

      {started ? (
        <>
          <p className="story-hint" ref={hint}>Nhấn giữ để tua ngược</p>
          <ol className="story-chapters">
            {CHAPTERS.map((c, i) => (
              <li key={c.label}>
                <button type="button" aria-current={i === chapter} onClick={() => jump(i)}><i /><span>{c.label}</span></button>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <div className="story-start">
          <button type="button" onClick={start}>Bắt đầu</button>
        </div>
      )}
    </main>
  );
}
