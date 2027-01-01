"use client";
import { useEffect, useRef, useState } from "react";

const SRC = "/loader-hands.png";
const THRESHOLD = 128;
const BG = "#000";
const FG = "#fff";
const GLYPHS = "01#%*+:;=";
const PRINT = 1.0;
const TOUCH = 2.4;
const REVEAL = 2.6;
const SCAN = 1.1;
const END = REVEAL + SCAN + 0.1;

type Dot = { x: number; y: number; r: number; side: number; appear: number; j: number; dg: number; ux: number; uy: number };

export default function IntroLoader() {
  const [show, setShow] = useState(true);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = cvRef.current!, wrap = wrapRef.current!, ctx = cv.getContext("2d")!;
    document.body.style.overflow = "hidden";
    let raf = 0, start = 0, dead = false, revealed = false, painted = false;
    const raw: { x: number; y: number; n: number }[] = [];
    let iw = 0, ih = 0, W = 0, H = 0, gx = 0, gy = 0, minY = 0, maxY = 0, font = 10;
    let tipUx = 1, tipUy = 0, shift = 0;
    let colJ: number[] = [];
    let mx = -9999, my = -9999;
    let dots: Dot[] = [];
    const cl = (v: number) => Math.max(0, Math.min(1, v));
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
    const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const glyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

    const finish = () => {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      document.body.style.overflow = "";
      setShow(false);
    };

    const extract = (img: HTMLImageElement) => {
      iw = img.naturalWidth; ih = img.naturalHeight;
      const o = document.createElement("canvas");
      o.width = iw; o.height = ih;
      const g = o.getContext("2d")!;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, iw, ih).data;
      const seen = new Uint8Array(iw * ih);
      const on = (i: number) => (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3 > THRESHOLD;
      const stack: number[] = [];
      for (let p = 0; p < iw * ih; p++) {
        if (seen[p] || !on(p)) continue;
        let sx = 0, sy = 0, n = 0;
        seen[p] = 1; stack.push(p);
        while (stack.length) {
          const q = stack.pop()!, x = q % iw, y = (q / iw) | 0;
          sx += x; sy += y; n++;
          for (const nb of [q - 1, q + 1, q - iw, q + iw]) {
            if (nb < 0 || nb >= iw * ih || seen[nb]) continue;
            if (Math.abs((nb % iw) - x) > 1) continue;
            if (on(nb)) { seen[nb] = 1; stack.push(nb); }
          }
        }
        if (n >= 2) raw.push({ x: sx / n, y: sy / n, n });
      }
    };

    const layout = () => {
      const dpr = devicePixelRatio || 1;
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = Math.min((W * 0.95) / iw, (H * 0.9) / ih);
      const ox = (W - iw * s) / 2, oy = (H - ih * s) / 2;
      const pts = raw.map(b => ({
        x: ox + b.x * s, y: oy + b.y * s,
        r: Math.max(0.8, Math.sqrt(b.n / Math.PI) * s),
        side: b.x < iw / 2 ? -1 : 1,
      }));
      const L = pts.filter(p => p.side < 0), R = pts.filter(p => p.side > 0);
      const lt = L.length ? L.reduce((a, b) => (b.x > a.x ? b : a)) : { x: W / 2 - 20, y: H / 2 };
      const rt = R.length ? R.reduce((a, b) => (b.x < a.x ? b : a)) : { x: W / 2 + 20, y: H / 2 };
      gx = (lt.x + rt.x) / 2; gy = (lt.y + rt.y) / 2;
      const vx = rt.x - lt.x, vy = rt.y - lt.y, len = Math.hypot(vx, vy) || 1;
      tipUx = vx / len; tipUy = vy / len;
      minY = Infinity; maxY = -Infinity;
      for (const p of pts) { if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y; }
      const rs = pts.map(p => p.r).sort((a, b) => a - b);
      font = Math.max(8, (rs[rs.length >> 1] || 2) * 3.2);
      shift = Math.max(0, (len - font * 0.6) / 2);
      colJ = Array.from({ length: Math.ceil(W / font) + 1 }, () => Math.random());
      dots = pts.map(p => {
        const dx = p.x - gx, dy = p.y - gy, dg = Math.hypot(dx, dy) || 1;
        return {
          ...p,
          appear: 0.05 + ((p.y - minY) / (maxY - minY || 1)) * PRINT + Math.random() * 0.12,
          j: Math.random(), dg, ux: dx / dg, uy: dy / dg,
        };
      });
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.font = `${font}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const rv = t > REVEAL ? easeInOut(cl((t - REVEAL) / SCAN)) : -1;
      const sy = rv < 0 ? -1 : -font * 4 + rv * (H + font * 8);
      const colY = (x: number) => sy - (colJ[Math.max(0, Math.floor(x / font))] || 0) * font * 3;

      ctx.globalAlpha = 1;
      ctx.fillStyle = BG;
      if (rv < 0) ctx.fillRect(0, 0, W, H);
      else for (let i = 0; i < colJ.length; i++) {
        const yc = colY(i * font);
        if (yc < H) ctx.fillRect(i * font, Math.max(0, yc), font + 1, H);
      }
      ctx.fillStyle = FG;

      const out = (1 - easeOut(cl(t / 1.6))) * 40;
      const close = easeInOut(cl((t - 1.6) / (TOUCH - 1.6)));
      const waveR = t > TOUCH ? (t - TOUCH) * W * 1.1 : -1;

      for (const d of dots) {
        if (t < d.appear) continue;
        const toward = close * shift * (d.side < 0 ? 1 : -1);
        let x = d.x + d.side * out + tipUx * toward;
        let y = d.y + tipUy * toward;
        let grow = 1;
        const age = t - d.appear;

        if (t > 1.6 && t < TOUCH && d.dg < 80) {
          const k = cl((t - 1.6) / (TOUCH - 1.6)) * (1 - d.dg / 80) * 1.6;
          x += (Math.random() - 0.5) * k; y += (Math.random() - 0.5) * k;
        }
        if (waveR > 0) {
          const off = d.dg - waveR;
          if (off > -50 && off < 50) {
            const w = Math.cos((off / 50) * (Math.PI / 2));
            x += d.ux * w * 8; y += d.uy * w * 8; grow += w * 0.7;
          }
        }
        if (!revealed) {
          const ex = x - mx, ey = y - my, ed = Math.hypot(ex, ey);
          if (ed < 90 && ed > 0) { const p = ((90 - ed) / 90) * 18; x += (ex / ed) * p; y += (ey / ed) * p; }
        }

        if (rv >= 0) {
          const yc = colY(x);
          if (y < yc - font) continue;
          if (y < yc + font) { ctx.globalAlpha = 0.9; ctx.fillText(glyph(), x, y); continue; }
        }
        if (age < 0.25) {
          ctx.globalAlpha = 0.35 + Math.random() * 0.5;
          ctx.fillText(glyph(), x, y);
          continue;
        }
        if (age < 0.4) grow += ((0.4 - age) / 0.15) * 0.6;
        ctx.globalAlpha = 0.78 + 0.22 * Math.sin(t * 3 + d.j * 20);
        ctx.beginPath(); ctx.arc(x, y, d.r * grow, 0, Math.PI * 2); ctx.fill();
      }

      if (t < PRINT + 0.2) {
        const ly = minY + cl((t - 0.05) / PRINT) * (maxY - minY);
        ctx.globalAlpha = 0.25 * (1 - cl((t - PRINT) / 0.2));
        ctx.fillRect(0, ly, W, 1);
      }

      if (t > TOUCH && t < TOUCH + 0.3) {
        const p = (t - TOUCH) / 0.3;
        ctx.globalAlpha = 1 - p;
        ctx.beginPath(); ctx.arc(gx, gy, 2 + p * 7, 0, Math.PI * 2); ctx.fill();
      }

      if (rv > 0 && rv < 1) {
        for (let i = 0; i < colJ.length; i++) {
          const cx = i * font + font / 2, yc = colY(i * font);
          if (yc < -font * 3 || yc > H + font) continue;
          ctx.globalAlpha = 0.9; ctx.fillText(glyph(), cx, yc);
          ctx.globalAlpha = 0.45; ctx.fillText(glyph(), cx, yc - font);
          ctx.globalAlpha = 0.18; ctx.fillText(glyph(), cx, yc - font * 2);
        }
      }
      ctx.globalAlpha = 1;

      if (!painted) { painted = true; wrap.style.background = "transparent"; }
      if (!revealed && t > REVEAL) {
        revealed = true;
        wrap.style.pointerEvents = "none";
        if (hudRef.current) hudRef.current.style.opacity = "0";
      }
      if (pctRef.current) pctRef.current.textContent = String(Math.round(cl(t / REVEAL) * 100)).padStart(3, "0");
    };

    const frame = (now: number) => {
      if (dead) return;
      if (!start) start = now;
      const t = (now - start) / 1000;
      draw(t);
      if (t >= END) return finish();
      raf = requestAnimationFrame(frame);
    };

    const skip = () => {
      if (start && performance.now() - start < TOUCH * 1000) start = performance.now() - TOUCH * 1000;
    };
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };

    const img = new Image();
    img.src = SRC;
    img.decode().then(() => {
      if (dead) return;
      extract(img);
      if (!raw.length) return finish();
      layout();
      raf = requestAnimationFrame(frame);
    }).catch(finish);

    addEventListener("resize", layout);
    addEventListener("keydown", skip);
    addEventListener("pointermove", move);
    wrap.addEventListener("click", skip);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      removeEventListener("resize", layout);
      removeEventListener("keydown", skip);
      removeEventListener("pointermove", move);
      document.body.style.overflow = "";
    };
  }, []);

  if (!show) return null;
  return (
    <div ref={wrapRef} aria-hidden
      style={{ position: "fixed", inset: 0, zIndex: 9999, background: BG, cursor: "pointer" }}>
      <canvas ref={cvRef} style={{ display: "block" }} />
      <div ref={hudRef} style={{ transition: "opacity .3s" }}>
        <div style={{ position: "absolute", left: 24, bottom: 20, color: FG, opacity: 0.55, font: "12px ui-monospace, monospace", letterSpacing: "0.08em" }}>
          anii / <span ref={pctRef}>000</span>
        </div>
        <div style={{ position: "absolute", right: 24, bottom: 20, color: FG, opacity: 0.35, font: "12px ui-monospace, monospace" }}>
          click to skip
        </div>
      </div>
    </div>
  );
}
