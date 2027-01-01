"use client";
import { useEffect } from "react";

const CELL = 6;
const RADIUS = 110;
const FORCE = 26;
const SPRING = 0.12;
const DAMP = 0.78;

type B = { x: number; y: number; ox: number; oy: number; vx: number; vy: number };

function setup(el: HTMLElement) {
  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;z-index:2";
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d")!;
  const oldColor = el.style.color;
  const oldFill = el.style.getPropertyValue("-webkit-text-fill-color");
  const PAD = FORCE + 10;
  let blocks: B[] = [], color = "#fff";
  let bx = 0, by = 0, bw = 0, bh = 0, raf = 0, running = false;
  let cmx = -9999, cmy = -9999, wasNear = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const hideText = () => { el.style.color = "transparent"; el.style.setProperty("-webkit-text-fill-color", "transparent"); };
  const showText = () => {
    el.style.color = oldColor;
    if (oldFill) el.style.setProperty("-webkit-text-fill-color", oldFill);
    else el.style.removeProperty("-webkit-text-fill-color");
  };

  const render = () => {
    ctx.clearRect(0, 0, bw, bh);
    ctx.fillStyle = color;
    const s = CELL - 1;
    for (const b of blocks) ctx.fillRect(b.x + b.ox, b.y + b.oy, s, s);
  };

  const build = () => {
    showText();
    color = getComputedStyle(el).color;
    const r = el.getBoundingClientRect();
    bx = r.left + scrollX - PAD; by = r.top + scrollY - PAD;
    bw = Math.ceil(r.width + PAD * 2); bh = Math.ceil(r.height + PAD * 2);
    const o = document.createElement("canvas");
    o.width = bw; o.height = bh;
    const g = o.getContext("2d")!;
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "alphabetic";
    const range = document.createRange();
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const node = w.currentNode as Text;
      const s = node.nodeValue || "";
      const pcs = getComputedStyle(node.parentElement!);
      g.font = `${pcs.fontStyle} ${pcs.fontWeight} ${pcs.fontSize} ${pcs.fontFamily}`;
      const m = g.measureText("M");
      const fs = parseFloat(pcs.fontSize) || 16;
      const asc = m.fontBoundingBoxAscent || fs * 0.8;
      const desc = m.fontBoundingBoxDescent || fs * 0.2;
      for (let i = 0; i < s.length; i++) {
        let ch = s[i];
        if (!ch.trim()) continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        const rr = range.getBoundingClientRect();
        if (pcs.textTransform === "uppercase") ch = ch.toUpperCase();
        else if (pcs.textTransform === "lowercase") ch = ch.toLowerCase();
        g.fillText(ch, rr.left + scrollX - bx + rr.width / 2, rr.top + scrollY - by + (rr.height - (asc + desc)) / 2 + asc);
      }
    }
    const d = g.getImageData(0, 0, bw, bh).data;
    blocks = [];
    for (let y = 0; y < bh; y += CELL) for (let x = 0; x < bw; x += CELL) {
      const cx = Math.min(bw - 1, x + (CELL >> 1)), cy = Math.min(bh - 1, y + (CELL >> 1));
      if (d[(cy * bw + cx) * 4 + 3] > 128) blocks.push({ x, y, ox: 0, oy: 0, vx: 0, vy: 0 });
    }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = bw * dpr; cv.height = bh * dpr;
    cv.style.width = bw + "px"; cv.style.height = bh + "px";
    cv.style.left = bx + "px"; cv.style.top = by + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hideText();
    render();
  };

  const step = () => {
    let moving = false;
    const lx = cmx + scrollX - bx, ly = cmy + scrollY - by, h = CELL / 2;
    for (const b of blocks) {
      const dx = b.x + h + b.ox - lx, dy = b.y + h + b.oy - ly;
      const dist = Math.hypot(dx, dy);
      let fx = -b.ox * SPRING, fy = -b.oy * SPRING;
      if (dist < RADIUS && dist > 0.01) {
        const p = 1 - dist / RADIUS, f = p * p * FORCE * SPRING;
        fx += (dx / dist) * f; fy += (dy / dist) * f;
      }
      b.vx = (b.vx + fx) * DAMP; b.vy = (b.vy + fy) * DAMP;
      b.ox += b.vx; b.oy += b.vy;
      if (Math.abs(b.vx) > 0.02 || Math.abs(b.vy) > 0.02) moving = true;
    }
    render();
    if (moving) raf = requestAnimationFrame(step); else running = false;
  };

  const near = () => {
    const lx = cmx + scrollX - bx, ly = cmy + scrollY - by;
    return lx > -RADIUS && ly > -RADIUS && lx < bw + RADIUS && ly < bh + RADIUS;
  };
  const wake = () => { if (!running) { running = true; raf = requestAnimationFrame(step); } };
  const onMove = (e: PointerEvent) => { cmx = e.clientX; cmy = e.clientY; const n = near(); if (n || wasNear) wake(); wasNear = n; };
  const onScroll = () => { const n = near(); if (n || wasNear) wake(); wasNear = n; };
  const rebuild = () => { clearTimeout(timer); timer = setTimeout(build, 150); };

  const ro = new ResizeObserver(rebuild);
  ro.observe(document.body);
  const mo = new MutationObserver(rebuild);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("scroll", onScroll, { passive: true });
  build();
  document.fonts?.ready.then(build);

  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    ro.disconnect();
    mo.disconnect();
    removeEventListener("pointermove", onMove);
    removeEventListener("scroll", onScroll);
    cv.remove();
    showText();
  };
}

export default function PixelTitle() {
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    let cleanup: (() => void) | null = null;
    const init = () => {
      if (cleanup) return;
      const el = document.querySelector<HTMLElement>("[data-pixel-title]");
      if (el) cleanup = setup(el);
    };
    if ((window as unknown as { __introDone?: boolean }).__introDone || !document.querySelector("[data-intro-loader]")) init();
    window.addEventListener("intro:done", init);
    return () => { window.removeEventListener("intro:done", init); cleanup?.(); };
  }, []);
  return null;
}
