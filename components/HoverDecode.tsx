"use client";
import { useEffect } from "react";

const GLYPHS = "01#%*+:;=";
const DURATION = 0.35;
const SELECTOR = "a, button, [data-decode]";

export default function HoverDecode() {
  useEffect(() => {
    const running = new WeakSet<Element>();
    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      const el = t?.closest?.(SELECTOR) as HTMLElement | null;
      if (!el || running.has(el)) return;
      if (el.closest("[data-no-scramble],[data-decoding]") || el.querySelector("[data-decoding]")) return;
      const rel = e.relatedTarget as Node | null;
      if (rel && el.contains(rel)) return;
      const nodes: { node: Text; orig: string; last: string; seeds: number[] }[] = [];
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
        acceptNode: n => {
          const p = n.parentElement;
          if (!p || !n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          if (p.closest("svg,[data-no-scramble]")) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      while (w.nextNode()) {
        const node = w.currentNode as Text;
        const orig = node.nodeValue!;
        nodes.push({ node, orig, last: orig, seeds: Array.from({ length: orig.length }, () => Math.random()) });
      }
      if (!nodes.length) return;
      running.add(el);
      const t0 = performance.now();
      const step = (now: number) => {
        const elapsed = (now - t0) / 1000;
        const bucket = Math.floor(now / 45);
        const done = elapsed >= DURATION;
        for (const n of nodes) {
          if (n.node.nodeValue !== n.last) continue;
          let s = "";
          if (done) s = n.orig;
          else for (let i = 0; i < n.orig.length; i++) {
            const ch = n.orig[i];
            if (!ch.trim()) { s += ch; continue; }
            const at = ((i / n.orig.length) * 0.6 + n.seeds[i] * 0.4) * DURATION;
            s += elapsed >= at ? ch : GLYPHS[(bucket + ((n.seeds[i] * 97) | 0)) % GLYPHS.length];
          }
          if (s !== n.last) { n.node.nodeValue = s; n.last = s; }
        }
        if (done) { running.delete(el); return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    document.addEventListener("pointerover", onOver);
    return () => document.removeEventListener("pointerover", onOver);
  }, []);
  return null;
}
