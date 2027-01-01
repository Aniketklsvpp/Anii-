"use client";
import { useEffect, useRef } from "react";

const HIDE_NATIVE_CURSOR = true;
const DOT_SIZE = 2.2;
const GAP = 4;
const RING = 14;
const SCATTER = 0.6;

export default function DotCursor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    let W = 0, H = 0, raf = 0, running = false, visible = false;
    let mx = -100, my = -100, pmx = -100, pmy = -100;
    let speed = 0, hover = 0, hoverT = 0, color = "#fff", lastColor = 0;
    const dots = Array.from({ length: 9 }, (_, i) => ({
      x: -100, y: -100,
      hx: ((i % 3) - 1) * GAP, hy: (Math.floor(i / 3) - 1) * GAP,
      lag: 0.16 + Math.random() * 0.22,
      a: Math.random() * Math.PI * 2,
    }));

    let style: HTMLStyleElement | null = null;
    if (HIDE_NATIVE_CURSOR) {
      style = document.createElement("style");
      style.textContent = "html, html * { cursor: none !important; } input, textarea, [contenteditable] { cursor: text !important; }";
      document.head.appendChild(style);
    }

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const loop = () => {
      const now = performance.now();
      if (now - lastColor > 500) { lastColor = now; color = getComputedStyle(document.body).color || "#fff"; }
      const vx = mx - pmx, vy = my - pmy;
      pmx = mx; pmy = my;
      speed += (Math.min(60, Math.hypot(vx, vy)) - speed) * 0.2;
      hover += (hoverT - hover) * 0.2;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = color;
      let moving = speed > 0.05 || Math.abs(hoverT - hover) > 0.01;
      const spread = speed * SCATTER;
      dots.forEach((d, i) => {
        d.a += 0.05 + speed * 0.01;
        const ang = (i / dots.length) * Math.PI * 2;
        const ox = d.hx * (1 - hover) + Math.cos(ang) * RING * hover;
        const oy = d.hy * (1 - hover) + Math.sin(ang) * RING * hover;
        const tx = mx + ox + Math.cos(d.a + i) * spread;
        const ty = my + oy + Math.sin(d.a * 1.3 + i) * spread;
        d.x += (tx - d.x) * d.lag;
        d.y += (ty - d.y) * d.lag;
        if (Math.abs(tx - d.x) > 0.1 || Math.abs(ty - d.y) > 0.1) moving = true;
        ctx.globalAlpha = visible ? 0.9 : 0;
        ctx.beginPath(); ctx.arc(d.x, d.y, DOT_SIZE, 0, Math.PI * 2); ctx.fill();
      });
      if (moving) raf = requestAnimationFrame(loop); else running = false;
    };
    const wake = () => { if (!running) { running = true; raf = requestAnimationFrame(loop); } };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      if (!visible) { visible = true; dots.forEach(d => { d.x = mx; d.y = my; }); pmx = mx; pmy = my; }
      wake();
    };
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null;
      hoverT = t && t.closest && t.closest("a,button,[role=button],input,select,textarea,label,[data-cursor-hover]") ? 1 : 0;
      wake();
    };
    const leave = () => { visible = false; wake(); };

    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("mouseleave", leave);
      style?.remove();
    };
  }, []);

  return <canvas ref={ref} aria-hidden style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 10000 }} />;
}
