// Lớp hiệu ứng: khối hạt 3D quanh từng drone, nền point cloud kiểu bản đồ độ sâu,
// khung nhận diện "mắt máy" và ảnh xoay trong không gian.
import { ease, type Drone, type Rect } from "./engine";

// Toàn bộ hạt được tính trên GPU nên vẽ được cả trăm nghìn drone.
// kind: 0 khối hạt quanh drone đội hình, 1 nền bản đồ độ sâu, 2 dải ngân hà trên trời, 3 pháo sáng chuyển cảnh
const VS = `
attribute vec4 q; attribute vec2 a; attribute vec2 b; attribute vec4 c; attribute float rad;
uniform vec2 R, O; uniform float D, S, time, yaw, tp, mode, kind, age;
varying vec4 v;
float h(float n){return fract(sin(n)*43758.5453);}
vec2 scr(float x,float y){return O+vec2(x,y)*S;}
void main(){
  vec2 p; vec3 col; float al, sz;
  if(kind<.5){
    float th=time*.9+q.z*3.14, co=cos(th), si=sin(th);
    float rx=q.x*co-q.z*si, rz=q.x*si+q.z*co, lag=q.w;
    p=mix(a,b,lag*1.8);
    float r=rad*(h(q.x*91.+q.y*17.)>.86?2.3:1.);
    p+=vec2(rx*r, q.y*r+rz*r*.18);
    // hiệu ứng chuyển cảnh, mỗi lần một kiểu
    float k=sin(3.14159*tp); k*=k;
    if(k>0.){
      vec2 m=scr(640.,360.), d=p-m; float len=length(d)+1., u=q.w, e=k*S;
      if(mode<1.5){ float an=k*(2.6+u*3.)*(200./(len/S+80.)); float cc=cos(an), ss=sin(an); p=m+vec2(d.x*cc-d.y*ss,d.x*ss+d.y*cc)*(1.+k*.35*u); }
      else if(mode<2.5){ p+=normalize(d+q.xy*30.)*e*(90.+330.*h(u*77.+q.x))+q.xy*e*60.; }
      else if(mode<3.5){ p.y+=sin(p.x/S*.018+time*6.+u*2.)*e*(70.+u*80.); p.x+=cos(u*40.+time*3.)*e*40.; }
      else if(mode<4.5){ float an=u*12.566+p.y/S*.03+time*4.; p.x=mix(p.x,O.x+(640.+cos(an)*(150.+u*130.))*S,k); p.y+=sin(an)*e*46.-e*u*90.; }
      else { p.y-=e*(120.+h(q.x*13.+u)*360.); p.x+=sin(u*30.+time*2.)*e*70.; }
    }
    float tw=.6+.4*sin(time*5.+q.x*40.);
    col=mix(c.rgb,vec3(1.,.93,.8),step(.93,h(q.y*33.))*.8+k*.25*h(q.z*9.));
    al=c.a*(.085+.13*(rz+1.)*.5)*tw*(1.+k*1.4);
    sz=(1.0+(rz+1.)*.62)*max(S,.65)*(1.+k*.5);
  } else if(kind<1.5){
    float u=q.y, z=34.-u*27., wx=(q.x-.5)*46.+sin(yaw)*(z-18.)*.7;
    float wave=sin(wx*.55+time*.9)*sin(z*.5-time*.6)+.35*sin(wx*1.7-time*1.6);
    float scan=fract(time*.22), hit=exp(-pow((u-scan)/.03,2.));
    float ring=age<2.2?exp(-pow((length(vec2(wx,(z-16.)*1.3))-age*13.)/1.1,2.))*(1.-age/2.2):0.;
    p=scr(640.+900.*wx/z, 540.-900.*(wave*.5+ring*1.3-1.6)/z);
    float near=u*u;
    col=mix(vec3(.25+near*.55,.45,1.-near*.35),vec3(.5,1.,.85),clamp(hit+ring,0.,1.));
    al=.18+near*.32+hit*.7+ring*.9; sz=(1.4+near*2.4+hit*1.8+ring*3.)*max(S,.6);
  } else if(kind<2.5){
    // ba dải sáng uốn lượn nhiều tầng trên trời
    float band=floor(q.z*3.), u=fract(q.x+time*.012*(1.+band*.4));
    float y=.10+band*.11+.07*sin(u*9.+time*.5+band*2.)+.035*sin(u*23.-time*.9)+(q.y-.5)*.055*(1.+sin(u*14.+time))+(q.w-.5)*.012;
    p=vec2(u*R.x, y*R.y*.9+sin(yaw+u*3.)*14.);
    col=band<.5?vec3(.35,.65,1.):band<1.5?vec3(.7,.45,1.):vec3(.35,1.,.8);
    al=(.10+.22*h(q.w*91.))*(.6+.4*sin(time*2.+q.w*60.))*smoothstep(0.,.08,u)*smoothstep(1.,.92,u)*(1.+sin(3.14159*tp));
    sz=(1.+h(q.y*7.)*1.8)*max(S,.65);
  } else {
    float n=floor(q.z*7.), t=age-h(n+mode*5.)*.5, th=q.x*6.2832, sp=(.35+.65*sqrt(q.y))*(70.+90.*h(n*3.+mode));
    float on=step(0.,t)*max(0.,1.-t/1.8), e=1.-exp(-t*2.6);
    p=scr(120.+h(n*7.+mode*2.)*1040., 80.+h(n*11.+mode)*230.)+vec2(cos(th),sin(th))*sp*e*S+vec2(0.,t*t*26.*S);
    float hue=h(n*5.+mode*3.);
    col=hue<.25?vec3(1.,.55,.7):hue<.5?vec3(1.,.8,.4):hue<.75?vec3(.45,.8,1.):vec3(.7,.55,1.);
    al=on*(.45+.55*sin(time*14.+q.w*50.)*step(.6,t)); sz=(1.3+q.w*1.8)*max(S,.65);
  }
  v=vec4(col,clamp(al,0.,1.));
  gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);
  gl_PointSize=sz*D;
}`;
const FS = `precision mediump float;varying vec4 v;
void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;float a=smoothstep(1.,.15,d);gl_FragColor=vec4(v.rgb*v.a*a,v.a*a);}`;

export type View = { X: (x: number) => number; Y: (y: number) => number; s: number; W: number; H: number };

const hash = (i: number) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
// thời điểm chuyển cảnh, khớp với các chương trong engine
const CUTS = [1, 10, 21.5, 28.5, 37.5, 49, 54.5];
const DUR = 2.4;

export function createParticles(canvas: HTMLCanvasElement, per: number) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  const ext = gl?.getExtension("ANGLE_instanced_arrays");
  if (!gl || !ext) return null;
  const sh = (type: number, src: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);

  const cloud = (n: number, make: (i: number, out: Float32Array, o: number) => void) => {
    const d = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) make(i, d, i * 4);
    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    return { buf, n };
  };
  const rnd = (i: number) => [hash(i), hash(i + 0.31), hash(i + 0.67), hash(i + 0.13)];
  const around = cloud(per, (i, d, o) => { const r = rnd(i + 5); d.set([r[0] * 2 - 1, r[1] * 2 - 1, r[2] * 2 - 1, i / per], o); });
  const big = per > 40;
  const COLS = big ? 190 : 100, ROWS = big ? 70 : 40;
  const ground = cloud(COLS * ROWS, (i, d, o) => d.set([(i % COLS) / (COLS - 1), Math.floor(i / COLS) / (ROWS - 1), 0, 0], o));
  const sky = cloud(big ? 14000 : 5000, (i, d, o) => d.set(rnd(i + 70000), o));
  const works = cloud(big ? 4200 : 1800, (i, d, o) => d.set(rnd(i + 90000), o));

  const inst = new Float32Array(1400 * 9);
  const ibuf = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, ibuf);
  gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW);
  const loc = (n: string) => gl.getAttribLocation(pr, n);
  const aq = loc("q"), ai = [[loc("a"), 2, 0], [loc("b"), 2, 8], [loc("c"), 4, 16], [loc("rad"), 1, 32]];
  const U = (n: string) => gl.getUniformLocation(pr, n);
  const u = { R: U("R"), O: U("O"), D: U("D"), S: U("S"), time: U("time"), yaw: U("yaw"), tp: U("tp"), mode: U("mode"), kind: U("kind"), age: U("age") };
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.enableVertexAttribArray(aq);

  const stat = (set: { buf: WebGLBuffer; n: number }, kind: number) => {
    ai.forEach(([l]) => { gl.disableVertexAttribArray(l); ext.vertexAttribDivisorANGLE(l, 0); });
    gl.bindBuffer(gl.ARRAY_BUFFER, set.buf);
    gl.vertexAttribPointer(aq, 4, gl.FLOAT, false, 0, 0);
    gl.uniform1f(u.kind, kind);
    gl.drawArrays(gl.POINTS, 0, set.n);
  };

  return function draw(drones: Drone[], before: Drone[], v: View, t: number, time: number, yaw: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (canvas.width !== Math.round(v.W * dpr) || canvas.height !== Math.round(v.H * dpr)) {
      canvas.width = Math.round(v.W * dpr);
      canvas.height = Math.round(v.H * dpr);
    }
    let n = 0, count = 0;
    for (let d = 0; d < drones.length; d++) {
      const a = drones[d], b = before[d], lit = Math.min(1, a.lit);
      if (lit < 0.05) continue;
      inst[n++] = v.X(a.x); inst[n++] = v.Y(a.y); inst[n++] = v.X(b.x); inst[n++] = v.Y(b.y);
      inst[n++] = a.c[0] / 255; inst[n++] = a.c[1] / 255; inst[n++] = a.c[2] / 255; inst[n++] = lit;
      inst[n++] = 3.8 * a.r * (18 / a.z) * v.s;
      count++;
    }
    let cut = -1;
    for (let i = 0; i < CUTS.length; i++) if (t >= CUTS[i] - 0.3) cut = i;
    const age = cut < 0 ? 99 : t - CUTS[cut] + 0.3;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.R, v.W, v.H);
    gl.uniform2f(u.O, v.X(0), v.Y(0));
    gl.uniform1f(u.D, dpr);
    gl.uniform1f(u.S, v.s);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.yaw, yaw);
    gl.uniform1f(u.tp, Math.min(1, age / DUR) % 1);
    gl.uniform1f(u.mode, (cut % 5) + 1);
    gl.uniform1f(u.age, age);
    stat(sky, 2);
    stat(ground, 1);
    if (age < 2.6 && cut > 0) stat(works, 3);

    gl.uniform1f(u.kind, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, around.buf);
    gl.vertexAttribPointer(aq, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, ibuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst.subarray(0, n));
    ai.forEach(([l, size, off]) => {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, size, gl.FLOAT, false, 36, off);
      ext.vertexAttribDivisorANGLE(l, 1);
    });
    ext.drawArraysInstancedANGLE(gl.POINTS, 0, per, count);
  };
}

// xoay cả đội hình quanh trục đứng: mỗi drone có một độ sâu riêng nên thấy được khối
export function turn(list: Drone[], cx: number, yaw: number): Drone[] {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return list.map((d, i) => {
    const z = (hash(i + 9000) - 0.5) * 56, dx = d.x - cx, depth = dx * s + z * c;
    const k = 1 + depth * 0.00035;
    return { ...d, x: cx + (dx * c - z * s) * k, y: 360 + (d.y - 360) * k };
  });
}

// ---------- khung nhận diện ----------
type Box = { r: Rect; label: string; score: number; color: string };
function boxes(t: number, drones: Drone[]): { list: Box[]; a: number } {
  const span = (from: number, to: number) => ease((t - from) / 0.5) * (1 - ease((t - to) / 0.4));
  const hull = (): Rect => {
    const xs: number[] = [], ys: number[] = [];
    for (let i = 0; i < drones.length; i += 3) { xs.push(drones[i].x); ys.push(drones[i].y); }
    xs.sort((p, q) => p - q); ys.sort((p, q) => p - q);
    const at = (v: number[], f: number) => v[Math.floor(f * (v.length - 1))];
    const x = at(xs, 0.01) - 14, y = at(ys, 0.01) - 14;
    return { x, y, w: at(xs, 0.99) + 14 - x, h: at(ys, 0.99) + 14 - y };
  };
  if (t > 2.6 && t < 10) {
    const fallen = t > 5.2;
    return {
      a: span(2.8, 9.5),
      list: [{ r: hull(), label: fallen ? (t > 7.6 ? "ngã? nằm? · chưa chắc" : "ngã") : "người · đang đi", score: fallen ? (t > 7.6 ? 0.52 : 0.93) : 0.98, color: fallen ? (t > 7.6 ? "#ffc85c" : "#ff6a5a") : "#78ffd2" }],
    };
  }
  if (t > 23 && t < 28.6) {
    const u = Math.max(0, t - 21.5 - 1.8), bad = 640 + u * 70, good = 975 + u * 36, ng = bad + 41 > 815;
    return {
      a: span(23.4, 28),
      list: [
        { r: { x: 800, y: 136, w: 180, h: 160 }, label: "camera công nghiệp", score: 0.99, color: "#46a0ff" },
        { r: { x: bad - 8, y: 452, w: 118, h: 94 }, label: ng ? "NG · lỗi" : "đang kiểm", score: ng ? 0.97 : 0.61, color: ng ? "#ff6a5a" : "#cfd8ef" },
        { r: { x: good - 8, y: 452, w: 118, h: 94 }, label: "OK", score: 0.99, color: "#78ffd2" },
      ],
    };
  }
  if (t > 30.5 && t < 37.6) return {
    a: span(30.8, 37),
    list: [
      { r: { x: 620, y: 250, w: 150, h: 296 }, label: "thầy giáo", score: 0.97, color: "#ffba5c" },
      { r: { x: 812, y: 356, w: 84, h: 190 }, label: "học trò", score: 0.96, color: "#46a0ff" },
      { r: { x: 950, y: 310, w: 212, h: 236 }, label: "robot", score: 0.99, color: "#b080ff" },
    ],
  };
  return { list: [], a: 0 };
}

export function drawBoxes(g: CanvasRenderingContext2D, t: number, drones: Drone[], v: View) {
  const { list, a } = boxes(t, drones);
  if (a <= 0) return;
  g.save();
  g.globalCompositeOperation = "source-over";
  const fs = Math.max(10, Math.round(13 * v.s));
  g.font = `600 ${fs}px ui-monospace, Menlo, Consolas, monospace`;
  g.textBaseline = "middle";
  for (const { r, label, score, color } of list) {
    const x = v.X(r.x), y = v.Y(r.y), w = r.w * v.s, h = r.h * v.s, c = Math.min(w, h) * 0.2;
    g.strokeStyle = color;
    g.globalAlpha = a * 0.28;
    g.lineWidth = 1;
    g.strokeRect(x, y, w, h);
    g.globalAlpha = a;
    g.lineWidth = 2;
    g.beginPath();
    for (const [px, py, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
      g.moveTo(px + c * sx, py); g.lineTo(px, py); g.lineTo(px, py + c * sy);
    }
    g.stroke();
    const text = `${label}  ${(score + Math.sin(t * 9 + r.x) * 0.004).toFixed(2)}`;
    const tw = g.measureText(text).width + 12, tx = Math.max(4, Math.min(x, v.W - tw - 4));
    g.fillStyle = color;
    g.fillRect(tx, y - fs - 10, tw, fs + 8);
    g.fillStyle = "#04060f";
    g.fillText(text, tx + 6, y - fs / 2 - 6);
  }
  g.restore();
}

// ảnh xoay quanh trục đứng: vẽ theo từng dải dọc để có phối cảnh
export function drawCard(g: CanvasRenderingContext2D, im: HTMLImageElement, sx: number, sy: number, sw: number, sh: number, to: Rect, angle: number, pad: number) {
  const N = 24, cx = to.x + to.w / 2, cy = to.y + to.h / 2, c = Math.cos(angle), s = Math.sin(angle), F = 900;
  const proj = (u: number): [number, number] => {
    const x = (u - 0.5) * (to.w + 2 * pad), k = F / (F + x * s);
    return [cx + x * c * k, k];
  };
  g.fillStyle = "#fff";
  const H = to.h + 2 * pad, [l, kl] = proj(0), [r, kr] = proj(1);
  g.beginPath();
  g.moveTo(l, cy - (H * kl) / 2); g.lineTo(r, cy - (H * kr) / 2); g.lineTo(r, cy + (H * kr) / 2); g.lineTo(l, cy + (H * kl) / 2);
  g.fill();
  g.shadowBlur = 0; // chỉ khung ảnh phát sáng, tránh sọc dọc
  const inner = to.w / (to.w + 2 * pad), off = (1 - inner) / 2;
  for (let i = 0; i < N; i++) {
    const [a, ka] = proj(off + (inner * i) / N), [b, kb] = proj(off + (inner * (i + 1)) / N), h = (to.h * (ka + kb)) / 2;
    g.drawImage(im, sx + (sw * i) / N, sy, sw / N, sh, a, cy - h / 2, b - a + 0.7, h);
  }
}
