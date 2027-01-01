"use client";
import { useEffect, useRef, useState } from "react";

const SRC = "/loader-hands.png";
const THRESHOLD = 128;
const BG = "#000";
const FG = "#fff";
const GLYPHS = "01#%*+:;=";
const PRINT = 1.0;
const TOUCH = 2.4;
const LAUNCH = 2.5;
const STAGGER = 0.7;
const FLIGHT = 0.85;
const SETTLE = 0.18;
const REVEAL = 2.6;
const SCAN = 1.1;
const FLICKER_MS = 50;
const SCROLL_RESOLVE = 0.9;
const REPLAY_ON_SCROLL = false;

type Dot = { x: number; y: number; r: number; side: number; appear: number; j: number; dg: number; ux: number; uy: number; gone: number };
type TN = { node: Text; orig: string; t0: number; last: string; done: boolean; seeds: number[] };
type Grp = { el: HTMLElement; oldColor: string; oldFill: string; left: number; restored: boolean };
type Ch = {
  ch: string; tx: number; ty: number; sx: number; sy: number; cx: number; cy: number;
  launch: number; land: number; size: number; font: string; color: string; seed: number; settled: boolean; g: Grp;
};

export default function IntroLoader() {
  const [show, setShow] = useState(true);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = cvRef.current!, wrap = wrapRef.current!, ctx = cv.getContext("2d")!;
    document.body.style.overflow = "hidden";
    let raf = 0, start = 0, stopped = false, hidden = false, revealed = false, painted = false, collected = false;
    const raw: { x: number; y: number; n: number }[] = [];
    let iw = 0, ih = 0, W = 0, H = 0, gx = 0, gy = 0, minY = 0, maxY = 0, font = 10;
    let tipUx = 1, tipUy = 0, shift = 0;
    let colJ: number[] = [];
    let mx = -9999, my = -9999;
    let dots: Dot[] = [];
    let chars: Ch[] = [];
    let grps: Grp[] = [];
    let endT = Infinity;
    const handled = new WeakSet<Text>();
    const groups = new Map<Element, Text[]>();
    let active: TN[] = [];
    let sraf = 0, scrollOn = false;
    let io: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;

    const cl = (v: number) => Math.max(0, Math.min(1, v));
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
    const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const glyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
    const scramble = (s: string) => s.replace(/\S/g, () => glyph());

    const acceptText = (n: Node) => {
      const p = n.parentElement;
      if (!p || !n.nodeValue || !n.nodeValue.trim()) return false;
      if (wrap.contains(p)) return false;
      if (p.closest("[data-no-scramble],script,style,noscript,textarea,svg")) return false;
      return true;
    };
    const walk = (root: Node, fn: (t: Text) => void) => {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: n => (acceptText(n) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
      });
      while (w.nextNode()) fn(w.currentNode as Text);
    };

    // ---------- scroll decode ----------
    const makeTN = (node: Text, t0: number): TN => {
      const orig = node.nodeValue!;
      const s = scramble(orig);
      node.nodeValue = s;
      return { node, orig, t0, last: s, done: false, seeds: Array.from({ length: orig.length }, () => Math.random()) };
    };
    const resolveStr = (tn: TN, el: number, total: number, bucket: number) => {
      const n = tn.orig.length;
      let s = "";
      for (let i = 0; i < n; i++) {
        const ch = tn.orig[i];
        if (ch.trim() === "") { s += ch; continue; }
        const at = ((i / n) * 0.5 + tn.seeds[i] * 0.5) * total * 0.9;
        s += el >= at ? ch : GLYPHS[(bucket + ((tn.seeds[i] * 97) | 0)) % GLYPHS.length];
      }
      return s;
    };
    const tick = (now: number) => {
      const bucket = Math.floor(now / FLICKER_MS);
      for (const tn of active) {
        if (tn.node.nodeValue !== tn.last) { tn.done = true; continue; }
        const el = (now - tn.t0) / 1000;
        const fin = el >= SCROLL_RESOLVE;
        const out = fin ? tn.orig : resolveStr(tn, el, SCROLL_RESOLVE, bucket);
        if (fin) { tn.done = true; tn.node.parentElement?.removeAttribute("data-decoding"); }
        if (out !== tn.last) { tn.node.nodeValue = out; tn.last = out; }
      }
      active = active.filter(a => !a.done);
      sraf = active.length ? requestAnimationFrame(tick) : 0;
    };
    const animateNode = (node: Text) => {
      if (!node.isConnected || !acceptText(node)) return;
      if (active.some(a => a.node === node)) return;
      active.push(makeTN(node, performance.now()));
      node.parentElement?.setAttribute("data-decoding", "");
      if (!sraf) sraf = requestAnimationFrame(tick);
    };
    const register = (root: Node) => {
      walk(root, node => {
        if (!REPLAY_ON_SCROLL && handled.has(node)) return;
        const el = node.parentElement!;
        let arr = groups.get(el);
        if (!arr) { arr = []; groups.set(el, arr); io!.observe(el); }
        if (!arr.includes(node)) arr.push(node);
      });
    };
    const startScrollEffects = () => {
      if (scrollOn) return;
      scrollOn = true;
      io = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const arr = groups.get(e.target) || [];
          for (const node of arr) {
            if (!REPLAY_ON_SCROLL && handled.has(node)) continue;
            handled.add(node);
            animateNode(node);
          }
          if (!REPLAY_ON_SCROLL) { io!.unobserve(e.target); groups.delete(e.target); }
        }
      }, { rootMargin: "0px 0px -8% 0px" });
      register(document.body);
      mo = new MutationObserver(muts => {
        for (const m of muts) m.addedNodes.forEach(n => {
          if (n.nodeType === 1) register(n);
          else if (n.nodeType === 3 && n.parentElement) register(n.parentElement);
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    };

    // ---------- flying text ----------
    const restoreGroup = (g: Grp) => {
      if (g.restored) return;
      g.restored = true;
      g.el.style.color = g.oldColor;
      if (g.oldFill) g.el.style.setProperty("-webkit-text-fill-color", g.oldFill);
      else g.el.style.removeProperty("-webkit-text-fill-color");
    };
    const restoreAll = () => grps.forEach(restoreGroup);

    const dotEnd = (d: Dot) => {
      const k = shift * (d.side < 0 ? 1 : -1);
      return { x: d.x + tipUx * k, y: d.y + tipUy * k };
    };

    const collectFly = () => {
      const range = document.createRange();
      const map = new Map<HTMLElement, Grp>();
      const list: { ch: string; tx: number; ty: number; size: number; font: string; color: string; g: Grp }[] = [];
      const nodes: Text[] = [];
      walk(document.body, node => {
        range.selectNodeContents(node);
        const r = range.getBoundingClientRect();
        if (r.width === 0 || r.bottom < 0 || r.top > innerHeight) return;
        nodes.push(node);
      });
      for (const node of nodes) {
        const el = node.parentElement!;
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
        handled.add(node);
        let g = map.get(el);
        if (!g) {
          g = { el, oldColor: el.style.color, oldFill: el.style.getPropertyValue("-webkit-text-fill-color"), left: 0, restored: false };
          map.set(el, g);
        }
        const fnt = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const s = node.nodeValue!;
        for (let i = 0; i < s.length; i++) {
          let ch = s[i], end = i + 1;
          const code = s.charCodeAt(i);
          if (code >= 0xd800 && code <= 0xdbff) { ch = s.slice(i, i + 2); end = i + 2; }
          if (ch.trim()) {
            range.setStart(node, i); range.setEnd(node, end);
            const rr = range.getBoundingClientRect();
            if (rr.width > 0 && rr.bottom > 0 && rr.top < innerHeight) {
              if (cs.textTransform === "uppercase") ch = ch.toUpperCase();
              else if (cs.textTransform === "lowercase") ch = ch.toLowerCase();
              list.push({ ch, tx: rr.left + rr.width / 2, ty: rr.top + rr.height / 2, size: parseFloat(cs.fontSize) || 16, font: fnt, color: cs.color, g });
              g.left++;
            }
          }
          i = end - 1;
        }
      }
      grps = [...map.values()].filter(g => g.left > 0);
      for (const g of grps) {
        g.el.style.color = "transparent";
        g.el.style.setProperty("-webkit-text-fill-color", "transparent");
      }
      list.sort((a, b) => (Math.round(a.ty / 8) - Math.round(b.ty / 8)) || (a.tx - b.tx));

      const order = dots.map((_, i) => i).sort(() => Math.random() - 0.5);
      const n = list.length;
      let last = 0;
      chars = list.map((c, k) => {
        const d = dots.length ? dots[order[k % order.length]] : null;
        const o = d ? dotEnd(d) : { x: gx, y: gy };
        const launch = LAUNCH + (n > 1 ? (k / (n - 1)) * STAGGER : 0);
        if (d) d.gone = Math.min(d.gone, launch);
        const dx = c.tx - o.x, dy = c.ty - o.y, len = Math.hypot(dx, dy) || 1;
        const off = (Math.random() * 2 - 1) * len * 0.35;
        const land = launch + FLIGHT;
        last = Math.max(last, land);
        return {
          ...c, sx: o.x, sy: o.y,
          cx: (o.x + c.tx) / 2 + (-dy / len) * off,
          cy: (o.y + c.ty) / 2 + (dx / len) * off,
          launch, land, seed: (Math.random() * 97) | 0, settled: false,
        };
      });
      endT = Math.max(last + SETTLE + 0.15, REVEAL + SCAN + 0.1);
    };

    const bez = (c: Ch, p: number) => {
      const q = 1 - p;
      return { x: q * q * c.sx + 2 * q * p * c.cx + p * p * c.tx, y: q * q * c.sy + 2 * q * p * c.cy + p * p * c.ty };
    };
    const drawFly = (t: number, bucket: number) => {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const c of chars) {
        if (c.g.restored || t < c.launch) continue;
        const gl = GLYPHS[(bucket + c.seed) % GLYPHS.length];
        if (t < c.land) {
          ctx.fillStyle = FG;
          for (const [lag, a] of [[0.08, 0.15], [0.04, 0.3]] as const) {
            const b = bez(c, easeInOut(cl((t - lag - c.launch) / FLIGHT)));
            ctx.globalAlpha = a;
            ctx.beginPath(); ctx.arc(b.x, b.y, 1.3, 0, Math.PI * 2); ctx.fill();
          }
          const p = easeInOut(cl((t - c.launch) / FLIGHT));
          const b = bez(c, p);
          const size = Math.max(6, font + (c.size - font) * p);
          ctx.font = `${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.globalAlpha = 0.55 + 0.45 * p;
          ctx.fillText(gl, b.x, b.y);
        } else {
          ctx.font = c.font;
          ctx.fillStyle = c.color;
          ctx.globalAlpha = 1;
          if (t < c.land + SETTLE) ctx.fillText(gl, c.tx, c.ty);
          else {
            ctx.fillText(c.ch, c.tx, c.ty);
            if (!c.settled) { c.settled = true; c.g.left--; if (c.g.left <= 0) restoreGroup(c.g); }
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    // ---------- lifecycle ----------
    const hide = () => {
      if (hidden) return;
      hidden = true;
      document.body.style.overflow = "";
      startScrollEffects();
      (window as unknown as { __introDone?: boolean }).__introDone = true;
      window.dispatchEvent(new Event("intro:done"));
      setShow(false);
    };
    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      restoreAll();
      hide();
    };

    // ---------- hands ----------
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
      const dpr = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = Math.min((W * 0.95) / iw, (H * 0.9) / ih);
      const ox = (W - iw * s) / 2, oy = (H - ih * s) / 2;
      const keep = W < 768 ? 0.55 : 1;
      const src = keep < 1 ? raw.filter((_, i) => ((i * 2654435761) % 1000) / 1000 < keep) : raw;
      const pts = src.map(b => ({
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
          j: Math.random(), dg, ux: dx / dg, uy: dy / dg, gone: Infinity,
        };
      });
    };

    const draw = (t: number, rv: number, colY: (x: number) => number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.font = `${font}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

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
      const ex = t > LAUNCH ? easeOut(cl((t - LAUNCH) / 0.9)) : 0;
      const fade = 1 - ex;

      for (const d of dots) {
        if (t < d.appear || t >= d.gone || fade <= 0) continue;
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
        if (ex > 0) { const push = ex * (40 + d.j * 80); x += d.ux * push; y += d.uy * push; }
        if (!revealed) {
          const ex2 = x - mx, ey2 = y - my, ed = Math.hypot(ex2, ey2);
          if (ed < 90 && ed > 0) { const p = ((90 - ed) / 90) * 18; x += (ex2 / ed) * p; y += (ey2 / ed) * p; }
        }

        if (rv >= 0) {
          const yc = colY(x);
          if (y < yc - font) continue;
          if (y < yc + font) { ctx.globalAlpha = 0.9 * fade; ctx.fillText(glyph(), x, y); continue; }
        }
        if (age < 0.25) {
          ctx.globalAlpha = (0.35 + Math.random() * 0.5) * fade;
          ctx.fillText(glyph(), x, y);
          continue;
        }
        if (age < 0.4) grow += ((0.4 - age) / 0.15) * 0.6;
        ctx.globalAlpha = (0.78 + 0.22 * Math.sin(t * 3 + d.j * 20)) * fade;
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
      if (pctRef.current) pctRef.current.textContent = String(Math.round(cl(t / LAUNCH) * 100)).padStart(3, "0");
    };

    const frame = (now: number) => {
      if (stopped) return;
      if (!start) start = now;
      const t = (now - start) / 1000;
      if (!collected && t >= LAUNCH - 0.05) { collected = true; collectFly(); }
      const rv = t > REVEAL ? easeInOut(cl((t - REVEAL) / SCAN)) : -1;
      const sy = rv < 0 ? -1 : -font * 4 + rv * (H + font * 8);
      const colY = (x: number) => sy - (colJ[Math.max(0, Math.floor(x / font))] || 0) * font * 3;
      draw(t, rv, colY);
      drawFly(t, Math.floor(now / FLICKER_MS));
      if (t >= endT) { stopped = true; restoreAll(); hide(); return; }
      if (t > 15) return stop();
      raf = requestAnimationFrame(frame);
    };

    const skip = () => {
      if (start && performance.now() - start < TOUCH * 1000) start = performance.now() - TOUCH * 1000;
    };
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };

    const img = new Image();
    img.src = SRC;
    img.decode().then(() => {
      if (stopped) return;
      extract(img);
      if (!raw.length) return stop();
      layout();
      raf = requestAnimationFrame(frame);
    }).catch(stop);

    addEventListener("resize", layout);
    addEventListener("keydown", skip);
    addEventListener("pointermove", move);
    wrap.addEventListener("click", skip);
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(sraf);
      restoreAll();
      for (const a of active) if (a.node.nodeValue === a.last) a.node.nodeValue = a.orig;
      io?.disconnect();
      mo?.disconnect();
      removeEventListener("resize", layout);
      removeEventListener("keydown", skip);
      removeEventListener("pointermove", move);
      document.body.style.overflow = "";
    };
  }, []);

  if (!show) return null;
  return (
    <div ref={wrapRef} aria-hidden data-intro-loader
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
