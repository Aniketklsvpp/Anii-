"use client";
import { useEffect, useRef } from "react";

const GAP = 8;
const SIZE = 2;
const HEIGHT = 8;

export default function ScrollDots() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    let W = 0, raf = 0, shown = 0, target = 0, running = false;

    const measure = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      target = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    };
    const render = () => {
      const color = getComputedStyle(document.body).color || "#fff";
      ctx.clearRect(0, 0, W, HEIGHT);
      ctx.fillStyle = color;
      const n = Math.floor(W / GAP), lit = shown * n;
      for (let i = 0; i < n; i++) {
        const on = i < lit;
        const head = on && i >= lit - 1;
        ctx.globalAlpha = on ? (head ? 1 : 0.85) : 0.12;
        ctx.beginPath();
        ctx.arc(i * GAP + GAP / 2, HEIGHT / 2, head ? SIZE * 1.4 : on ? SIZE : SIZE * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const step = () => {
      shown += (target - shown) * 0.2;
      if (Math.abs(target - shown) < 0.0005) shown = target;
      render();
      if (shown !== target) raf = requestAnimationFrame(step);
      else running = false;
    };
    const wake = () => { if (!running) { running = true; raf = requestAnimationFrame(step); } };
    const onScroll = () => { measure(); wake(); };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth;
      cv.width = W * dpr; cv.height = HEIGHT * dpr;
      cv.style.width = W + "px"; cv.style.height = HEIGHT + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measure(); render(); wake();
    };

    resize();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", resize);
    const mo = new MutationObserver(() => render());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", resize);
      mo.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden style={{ position: "fixed", top: 0, left: 0, pointerEvents: "none", zIndex: 9990 }} />;
}
