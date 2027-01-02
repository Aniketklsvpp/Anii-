"use client";
import { useEffect } from "react";

const CELL = 4;
const SCATTER = 220;
const DURATION = 0.75;
const MAX_DELAY = 0.35;
const SELECTOR = "[data-dot-heading]";

type Old = { c: string; f: string };
type P = { tx: number; ty: number; sx: number; sy: number; d: number };

const cl = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const hideText = (el: HTMLElement) => {
  el.style.color = "transparent";
  el.style.setProperty("-webkit-text-fill-color", "transparent");
};
const showText = (el: HTMLElement, old: Old) => {
  el.style.color = old.c;
  if (old.f) el.style.setProperty("-webkit-text-fill-color", old.f);
  else el.style.removeProperty("-webkit-text-fill-color");
};

function assemble(el: HTMLElement, old: Old) {
  showText(el, old);
  const color = getComputedStyle(el).color;
  const r = el.getBoundingClientRect();
  const bx = r.left + scrollX - SCATTER, by = r.top + scrollY - SCATTER;
  const bw = Math.ceil(r.width + SCATTER * 2), bh = Math.ceil(r.height + SCATTER * 2);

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
  hideText(el);

  const data = g.getImageData(0, 0, bw, bh).data;
  const pts: P[] = [];
  for (let y = 0; y < bh; y += CELL) for (let x = 0; x < bw; x += CELL) {
    const cx = Math.min(bw - 1, x + (CELL >> 1)), cy = Math.min(bh - 1, y + (CELL >> 1));
    if (data[(cy * bw + cx) * 4 + 3] > 128) {
      const a = Math.random() * Math.PI * 2, dist = 60 + Math.random() * (SCATTER - 60);
      pts.push({ tx: cx, ty: cy, sx: cx + Math.cos(a) * dist, sy: cy + Math.sin(a) * dist, d: Math.random() * MAX_DELAY });
    }
  }
  if (!pts.length) { showText(el, old); return; }

  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = `position:absolute;left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px;pointer-events:none;z-index:2;transition:opacity .3s`;
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d")!;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = bw * dpr; cv.height = bh * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const t0 = performance.now(), total = MAX_DELAY + DURATION;
  const step = (now: number) => {
    const t = (now - t0) / 1000;
    ctx.clearRect(0, 0, bw, bh);
    ctx.fillStyle = color;
    for (const p of pts) {
      const k = cl((t - p.d) / DURATION), e = easeOut(k);
      ctx.globalAlpha = 0.15 + 0.85 * k;
      ctx.beginPath();
      ctx.arc(p.sx + (p.tx - p.sx) * e, p.sy + (p.ty - p.sy) * e, CELL * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    if (t < total) { requestAnimationFrame(step); return; }
    showText(el, old);
    cv.style.opacity = "0";
    setTimeout(() => cv.remove(), 350);
  };
  requestAnimationFrame(step);
}

export default function DotHeadings() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));
    const olds = new Map<HTMLElement, Old>();
    const done = new WeakSet<HTMLElement>();
    for (const el of els) {
      el.setAttribute("data-no-scramble", "");
      olds.set(el, { c: el.style.color, f: el.style.getPropertyValue("-webkit-text-fill-color") });
      hideText(el);
    }
    let io: IntersectionObserver | null = null;
    const start = () => {
      if (io) return;
      io = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          if (done.has(el)) continue;
          done.add(el);
          io!.unobserve(el);
          assemble(el, olds.get(el)!);
        }
      }, { threshold: 0.6 });
      els.forEach(el => io!.observe(el));
    };
    if ((window as unknown as { __introDone?: boolean }).__introDone || !document.querySelector("[data-intro-loader]")) start();
    window.addEventListener("intro:done", start);
    return () => {
      window.removeEventListener("intro:done", start);
      io?.disconnect();
      els.forEach(el => showText(el, olds.get(el)!));
    };
  }, []);
  return null;
}
