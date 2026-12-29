"use client";

import { useEffect, useRef } from "react";
import { usePortfolio, type ThemeMode } from "@/components/PortfolioProvider";
import { SHARK_NODES } from "@/components/sharks/world";
import {
  angleDiff,
  applyContentColumnFade,
  clamp,
  hash3,
  rand,
  randInt,
} from "@/components/sharks/math";

const SPINE_NODES = 20;
const STEP_DT = 1 / 60;
const MAX_STEPS = 4;

const SKIN_RAMP = ":;t%SX8#@";
const FIN_GLYPHS = "%;tS:";
const RIDGE_GLYPHS = "@8%";
const EDGE_HEAVY = ":;";
const EDGE_LIGHT = ".',`";

const SUBSAMPLES = [0.25, 0.3, 0.75, 0.3, 0.25, 0.72, 0.75, 0.72];

const FLAG_BODY = 1;
const FLAG_FIN = 3;
const FLAG_RIDGE = 4;
const FLAG_EYE = 5;

type KoiPattern = "orange" | "blackGold";

function inTriangle(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number
) {
  const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
  const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
  const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
  const neg = d1 < 0 || d2 < 0 || d3 < 0;
  const pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}

/** Sleek, plump koi half-width along s in [0, 1] (rounded snout -> full shoulders -> pinched tail stalk -> forked fan tail). */
function koiHalfWidth(s: number) {
  if (s < 0.16) {
    return 0.135 * Math.pow(Math.sin(((s / 0.16) * Math.PI) / 2), 0.72);
  }
  if (s < 0.32) {
    const t = (s - 0.16) / 0.16;
    return 0.135 + 0.015 * Math.sin(t * Math.PI * 0.65);
  }
  if (s <= 0.74) {
    // Taper smoothly down to a narrow caudal peduncle (waist)
    const t = (s - 0.32) / 0.42;
    return 0.028 + 0.122 * Math.pow(1 - t, 1.35);
  }
  if (s <= 0.77) {
    return 0.028;
  }
  // Flowing fan-shaped tail fin
  const t = (s - 0.77) / 0.23;
  return 0.028 + 0.165 * Math.pow(t, 0.82);
}

interface KoiState {
  id: number;
  pattern: KoiPattern;
  length: number;
  nodes: Float32Array;
  heading: number;
  speed: number;
  baseCruiseDesktop: number;
  baseCruiseMobile: number;
  phase: number;
  turn: number;
  wander: number;
  wanderPhase: number;
}

export default function KoiFish() {
  const { theme, paused, sharksRef } = usePortfolio();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<ThemeMode>(theme);
  const pausedRef = useRef<boolean>(paused);

  const engineRef = useRef<{
    setPaused: (p: boolean) => void;
    redraw: () => void;
  } | null>(null);

  themeRef.current = theme;
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const layer = document.createElement("canvas");
    const layerCtx = layer.getContext("2d", { alpha: true });
    if (!layerCtx) return;

    let initialPaused = pausedRef.current;
    try {
      const stored = localStorage.getItem("portfolio-paused");
      if (stored === "true") initialPaused = true;
      else if (stored === "false") initialPaused = false;
    } catch {
      // Ignore storage errors
    }

    let disposed = false;
    let isPaused = initialPaused;
    let isHidden = document.hidden;
    let rafId = 0;
    let lastTs = 0;
    let acc = 0;
    let simTime = 0;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cw = 8;
    let ch = 12;

    const pointer = { x: 0, y: 0, active: false };
    let cachedFontFamily =
      getComputedStyle(canvas).fontFamily ||
      '"JetBrains Mono", ui-monospace, monospace';
    let cachedLayerFont = `600 ${Math.round(ch * 0.78)}px ${cachedFontFamily}`;

    const getKoiLength = (w: number) => (w < 768 ? 110 : 174);

    const createKoi = (
      id: number,
      pattern: KoiPattern,
      sx: number,
      sy: number,
      aimX: number,
      aimY: number,
      baseCruiseDesktop: number,
      baseCruiseMobile: number,
      wanderPhase: number
    ): KoiState => {
      const length = getKoiLength(width);
      const heading = Math.atan2(aimY - sy, aimX - sx);
      const nodes = new Float32Array(SPINE_NODES * 2);
      const seg = length / (SPINE_NODES - 1);
      for (let k = 0; k < SPINE_NODES; k++) {
        nodes[k * 2] = sx - Math.cos(heading) * seg * k;
        nodes[k * 2 + 1] = sy - Math.sin(heading) * seg * k;
      }
      return {
        id,
        pattern,
        length,
        nodes,
        heading,
        speed: width < 768 ? baseCruiseMobile : baseCruiseDesktop,
        baseCruiseDesktop,
        baseCruiseMobile,
        phase: rand(0, Math.PI * 2),
        turn: 0,
        wander: 0,
        wanderPhase,
      };
    };

    const isFarFromSharks = (px: number, py: number, minClearance: number) => {
      for (const sh of sharksRef.current) {
        for (let k = 0; k < SHARK_NODES; k += 3) {
          const d = Math.hypot(px - sh.nodes[k * 2], py - sh.nodes[k * 2 + 1]);
          if (d < minClearance) return false;
        }
      }
      return true;
    };

    const pickClearSpawn = (
      fallbackX: number,
      fallbackY: number,
      otherX?: number,
      otherY?: number
    ) => {
      const clearance = width < 768 ? 140 : 210;
      for (let attempt = 0; attempt < 24; attempt++) {
        const cx = rand(width * 0.14, width * 0.86);
        const cy = rand(height * 0.14, height * 0.86);
        if (
          otherX !== undefined &&
          otherY !== undefined &&
          Math.hypot(cx - otherX, cy - otherY) < clearance
        ) {
          continue;
        }
        if (isFarFromSharks(cx, cy, clearance)) {
          return { x: cx, y: cy };
        }
      }
      return { x: fallbackX, y: fallbackY };
    };

    const spawn1 = pickClearSpawn(width * 0.18, height * 0.72);
    const spawn2 = pickClearSpawn(
      width * 0.82,
      height * 0.24,
      spawn1.x,
      spawn1.y
    );

    const kois: KoiState[] = [
      // Koi 1: white/cream with orange (#ff8a3d) & red-orange (#ff5a36)
      createKoi(
        1,
        "orange",
        spawn1.x,
        spawn1.y,
        width * 0.66,
        height * 0.42,
        18,
        14,
        0
      ),
      // Koi 2: white/cream with black (#1a1a1a) & gold (#ffc24a), slightly slower
      createKoi(
        2,
        "blackGold",
        spawn2.x,
        spawn2.y,
        width * 0.3,
        height * 0.56,
        14.5,
        11.5,
        2.3
      ),
    ];

    const renderSpine = new Float32Array(SPINE_NODES * 2);
    const arc = new Float32Array(SPINE_NODES);
    let arcTotal = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width >= 1 ? rect.width : window.innerWidth;
      height = rect.height >= 1 ? rect.height : window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      const isMobile = width < 768;
      cw = isMobile ? 5 : 6;
      ch = isMobile ? 8 : 9;
      const len = getKoiLength(width);
      for (const k of kois) {
        k.length = len;
      }

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      layer.width = canvas.width;
      layer.height = canvas.height;
      cachedLayerFont = `600 ${Math.round(ch * 0.78)}px ${cachedFontFamily}`;
    };

    const stepOneKoi = (koi: KoiState, other: KoiState | undefined, dt: number) => {
      const L = koi.length;
      const nodes = koi.nodes;
      const hx = nodes[0];
      const hy = nodes[1];

      koi.wander = clamp(
        koi.wander +
          (Math.random() - 0.5) * dt * 1.6 +
          Math.sin(simTime * 0.32 + koi.wanderPhase) * dt * 0.28,
        -0.95,
        0.95
      );
      let dx =
        Math.cos(koi.heading) + Math.cos(koi.heading + koi.wander) * 0.55;
      let dy =
        Math.sin(koi.heading) + Math.sin(koi.heading + koi.wander) * 0.55;

      // Keep the two koi on independent paths (gentle separation if close)
      if (other) {
        const ox = hx - other.nodes[0];
        const oy = hy - other.nodes[1];
        const od = Math.hypot(ox, oy);
        const sepRange = L * 1.8;
        if (od < sepRange && od > 1e-3) {
          const push = (1 - od / sepRange) * 3.2;
          dx += (ox / od) * push;
          dy += (oy / od) * push;
        }
      }

      // Actively steer around all sharks so koi never overlap with sharks
      let avoidingShark = 0;
      for (const sh of sharksRef.current) {
        const safeR = L * 0.7 + sh.length * 0.36;
        let bestD2 = Infinity;
        let bx = 0;
        let by = 0;
        for (let k = 0; k < SHARK_NODES; k += 2) {
          const sx = sh.nodes[k * 2];
          const sy = sh.nodes[k * 2 + 1];
          const d2 = (hx - sx) ** 2 + (hy - sy) ** 2;
          if (d2 < bestD2) {
            bestD2 = d2;
            bx = sx;
            by = sy;
          }
        }
        const d = Math.sqrt(bestD2);
        if (d < safeR && d > 1e-3) {
          const w = 1 - d / safeR;
          const strength = w * w * 6.5;
          dx += ((hx - bx) / d) * strength;
          dy += ((hy - by) / d) * strength;
          avoidingShark = Math.max(avoidingShark, w);
        }
      }

      // Gentle flee from cursor
      let fleeing = 0;
      if (pointer.active) {
        const pr = 150;
        const fx = hx - pointer.x;
        const fy = hy - pointer.y;
        const d = Math.hypot(fx, fy);
        if (d < pr && d > 1e-3) {
          const w = (1 - d / pr) * 2.5;
          dx += (fx / d) * w;
          dy += (fy / d) * w;
          fleeing = 1 - d / pr;
        }
      }

      const desired = Math.atan2(dy, dx);
      const maxTurn = (0.72 + Math.max(fleeing, avoidingShark) * 1.35) * dt;
      const turned = clamp(angleDiff(koi.heading, desired), -maxTurn, maxTurn);
      koi.heading += turned;
      koi.turn += (turned / dt - koi.turn) * Math.min(1, dt * 3);

      const cruise =
        width < 768 ? koi.baseCruiseMobile : koi.baseCruiseDesktop;
      const targetSpeed =
        cruise * (1 + Math.max(fleeing * 0.85, avoidingShark * 0.7));
      koi.speed += (targetSpeed - koi.speed) * Math.min(1, dt * 1.5);
      koi.phase += dt * (2.1 + koi.speed / 22);

      nodes[0] += Math.cos(koi.heading) * koi.speed * dt;
      nodes[1] += Math.sin(koi.heading) * koi.speed * dt;

      const seg = L / (SPINE_NODES - 1);
      const maxBend = 0.17;
      let prevAngle = koi.heading + Math.PI;
      for (let k = 1; k < SPINE_NODES; k++) {
        const px = nodes[(k - 1) * 2];
        const py = nodes[(k - 1) * 2 + 1];
        let angle = Math.atan2(nodes[k * 2 + 1] - py, nodes[k * 2] - px);
        angle =
          prevAngle + clamp(angleDiff(prevAngle, angle), -maxBend, maxBend);
        nodes[k * 2] = px + Math.cos(angle) * seg;
        nodes[k * 2 + 1] = py + Math.sin(angle) * seg;
        prevAngle = angle;
      }

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let k = 0; k < SPINE_NODES; k++) {
        const x = nodes[k * 2];
        const y = nodes[k * 2 + 1];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }

      const pad = L * 0.35;
      if (
        maxX < -pad ||
        minX > width + pad ||
        maxY < -pad ||
        minY > height + pad
      ) {
        let exitEdge = 0;
        if (maxX < -pad) exitEdge = 0;
        else if (minX > width + pad) exitEdge = 1;
        else if (maxY < -pad) exitEdge = 2;
        else exitEdge = 3;

        const entryEdge = (exitEdge + randInt(1, 3)) % 4;
        let sx =
          entryEdge === 0
            ? -L * 0.15
            : entryEdge === 1
              ? width + L * 0.15
              : rand(width * 0.15, width * 0.85);
        let sy =
          entryEdge === 2
            ? -L * 0.15
            : entryEdge === 3
              ? height + L * 0.15
              : rand(height * 0.15, height * 0.85);
        for (let attempt = 0; attempt < 10; attempt++) {
          const candEdge = (exitEdge + randInt(1, 3)) % 4;
          const cx =
            candEdge === 0
              ? -L * 0.15
              : candEdge === 1
                ? width + L * 0.15
                : rand(width * 0.15, width * 0.85);
          const cy =
            candEdge === 2
              ? -L * 0.15
              : candEdge === 3
                ? height + L * 0.15
                : rand(height * 0.15, height * 0.85);
          if (isFarFromSharks(cx, cy, L * 0.9)) {
            sx = cx;
            sy = cy;
            break;
          }
        }
        const aimX = width * 0.5 + rand(-width * 0.22, width * 0.22);
        const aimY = height * 0.5 + rand(-height * 0.22, height * 0.22);
        koi.heading = Math.atan2(aimY - sy, aimX - sx);
        koi.wander = 0;
        for (let k = 0; k < SPINE_NODES; k++) {
          nodes[k * 2] = sx - Math.cos(koi.heading) * seg * k;
          nodes[k * 2 + 1] = sy - Math.sin(koi.heading) * seg * k;
        }
      }
    };

    const sample = {
      flag: 0,
      shade: 0,
      patch: 0, // 0 = base cream/white, 1 = primary accent, 2 = secondary accent
      s: 0,
      v: 0,
      dist: 0,
    };

    const sampleKoi = (
      px: number,
      py: number,
      L: number,
      pattern: KoiPattern,
      finTipLeft: number,
      finTipRight: number
    ): boolean => {
      let best = Infinity;
      let bestS = 0;
      let bestSign = 1;
      let bestNx = 0;
      let bestNy = 0;
      let ahead = false;

      for (let k = 0; k < SPINE_NODES - 1; k++) {
        const ax = renderSpine[k * 2];
        const ay = renderSpine[k * 2 + 1];
        const sx = renderSpine[(k + 1) * 2] - ax;
        const sy = renderSpine[(k + 1) * 2 + 1] - ay;
        const len2 = sx * sx + sy * sy || 1;
        const raw = ((px - ax) * sx + (py - ay) * sy) / len2;
        const u = clamp(raw, 0, 1);
        const qx = ax + sx * u;
        const qy = ay + sy * u;
        const d2 = (px - qx) ** 2 + (py - qy) ** 2;
        if (d2 < best) {
          best = d2;
          const len = Math.sqrt(len2);
          bestS = (arc[k] + u * len) / arcTotal;
          bestSign = sx * (py - ay) - sy * (px - ax) >= 0 ? 1 : -1;
          bestNx = (-sy / len) * bestSign;
          bestNy = (sx / len) * bestSign;
          ahead = k === 0 && raw < 0;
        }
      }

      const a = Math.sqrt(best);
      const s = bestS;
      const u = s * L;
      sample.dist = a;
      sample.s = s;
      sample.v = a * bestSign;
      if (ahead) return false;

      const w = koiHalfWidth(s) * L;
      const isTail = s > 0.76;

      if (isTail) {
        const across = a / (w || 1);
        const forkCut = s > 0.87 ? ((s - 0.87) / 0.13) * 0.44 : 0;
        const fanEdge = 0.96 + 0.04 * Math.cos(across * Math.PI);
        if (a <= w && s <= fanEdge && across >= forkCut) {
          sample.flag = FLAG_FIN;
          sample.shade = 0.52 - across * 0.2;
          sample.patch =
            pattern === "orange"
              ? s < 0.84
                ? 1
                : 0
              : s < 0.83 && across < 0.45
                ? 1
                : 0;
          return true;
        }
      } else if (a <= w) {
        const across = a / (w || 1);
        const facing = (bestNx * -0.6 + bestNy * -0.8) * across;
        let shade = 0.7 - across * across * 0.34 + facing * 0.22;
        let flag = FLAG_BODY;

        if (s > 0.075 && s < 0.115 && across > 0.62 && across < 0.88) {
          flag = FLAG_EYE;
          shade = 0;
        } else if (s > 0.34 && s < 0.56 && across < 0.18) {
          flag = FLAG_RIDGE;
          shade = 0.95;
        }

        const vNorm = (a * bestSign) / L;
        let patch = 0;
        if (pattern === "orange") {
          const p1 = Math.hypot((s - 0.15) / 0.1, (vNorm - 0.02) / 0.1);
          const p2 = Math.hypot((s - 0.4) / 0.12, (vNorm + 0.03) / 0.1);
          const p3 = Math.hypot((s - 0.6) / 0.08, (vNorm - 0.01) / 0.08);
          if (p1 < 0.82 || p3 < 0.82) patch = 2; // #ff5a36 red-orange
          else if (p1 < 1.12 || p2 < 1.05 || p3 < 1.08) patch = 1; // #ff8a3d orange
        } else {
          const b1 = Math.hypot((s - 0.22) / 0.09, (vNorm + 0.02) / 0.09);
          const b2 = Math.hypot((s - 0.48) / 0.1, (vNorm - 0.02) / 0.08);
          const g1 = Math.hypot((s - 0.11) / 0.055, (vNorm - 0.01) / 0.06);
          const g2 = Math.hypot((s - 0.62) / 0.065, (vNorm + 0.01) / 0.06);
          if (b1 < 0.95 || b2 < 0.9) patch = 1; // #1a1a1a black patch
          else if (g1 < 0.88 || g2 < 0.88) patch = 2; // #ffc24a gold patch
        }

        sample.flag = flag;
        sample.shade = clamp(shade, 0.2, 1);
        sample.patch = patch;
        return true;
      }

      // Swept-back rounded koi pectoral fins extending cleanly outside the body
      const finTip = bestSign > 0 ? finTipRight : finTipLeft;
      if (
        inTriangle(u, a, L * 0.21, L * 0.06, L * 0.36, L * 0.05, L * 0.44, finTip) ||
        (u >= L * 0.28 &&
          u <= L * 0.46 &&
          a >= L * 0.09 &&
          Math.hypot(
            (u - L * 0.38) / (L * 0.085),
            (a - finTip * 0.68) / (finTip * 0.34)
          ) <= 1)
      ) {
        sample.flag = FLAG_FIN;
        sample.shade = 0.56;
        sample.patch = 0;
        return true;
      }

      return false;
    };

    const drawOneKoiIntoLayer = (
      koi: KoiState,
      bounds: { minX: number; minY: number; maxX: number; maxY: number }
    ) => {
      const L = koi.length;
      const n = koi.nodes;
      const swim = clamp(koi.speed / 22, 0.7, 1.3);

      for (let k = 0; k < SPINE_NODES; k++) {
        const s = k / (SPINE_NODES - 1);
        const a = Math.max(0, k - 1);
        const b = Math.min(SPINE_NODES - 1, k + 1);
        let tx = n[a * 2] - n[b * 2];
        let ty = n[a * 2 + 1] - n[b * 2 + 1];
        const tl = Math.hypot(tx, ty) || 1;
        tx /= tl;
        ty /= tl;
        const amp = L * 0.1 * (0.06 + 0.94 * Math.pow(s, 1.85)) * swim;
        const off = amp * Math.sin(koi.phase - s * 4.5);
        renderSpine[k * 2] = n[k * 2] - ty * off;
        renderSpine[k * 2 + 1] = n[k * 2 + 1] + tx * off;
      }

      arc[0] = 0;
      for (let k = 1; k < SPINE_NODES; k++) {
        arc[k] =
          arc[k - 1] +
          Math.hypot(
            renderSpine[k * 2] - renderSpine[(k - 1) * 2],
            renderSpine[k * 2 + 1] - renderSpine[(k - 1) * 2 + 1]
          );
      }
      arcTotal = arc[SPINE_NODES - 1] || 1;

      const bank = clamp(koi.turn * 0.4, -0.3, 0.3);
      const finTipRight = L * 0.27 * (1 - bank);
      const finTipLeft = L * 0.27 * (1 + bank);

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (let k = 0; k < SPINE_NODES; k++) {
        minX = Math.min(minX, renderSpine[k * 2]);
        maxX = Math.max(maxX, renderSpine[k * 2]);
        minY = Math.min(minY, renderSpine[k * 2 + 1]);
        maxY = Math.max(maxY, renderSpine[k * 2 + 1]);
      }

      const cols = Math.ceil(width / cw);
      const rows = Math.ceil(height / ch);
      const reach = L * 0.36;
      const c0 = Math.max(0, Math.floor((minX - reach) / cw));
      const c1 = Math.min(cols - 1, Math.floor((maxX + reach) / cw));
      const r0 = Math.max(0, Math.floor((minY - reach) / ch));
      const r1 = Math.min(rows - 1, Math.floor((maxY + reach) / ch));
      if (c0 > c1 || r0 > r1) return;

      if (c0 * cw < bounds.minX) bounds.minX = c0 * cw;
      if ((c1 + 1) * cw > bounds.maxX) bounds.maxX = (c1 + 1) * cw;
      if (r0 * ch < bounds.minY) bounds.minY = r0 * ch;
      if ((r1 + 1) * ch > bounds.maxY) bounds.maxY = (r1 + 1) * ch;

      const skipBeyond = reach + Math.hypot(cw, ch);

      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const x = c * cw;
          const y = r * ch;
          const centerHit = sampleKoi(
            x + cw / 2,
            y + ch / 2,
            L,
            koi.pattern,
            finTipLeft,
            finTipRight
          );
          if (!centerHit && sample.dist > skipBeyond) continue;

          const flag = sample.flag;
          const shade = sample.shade;
          const patch = sample.patch;
          const s = sample.s;
          const v = sample.v;

          let hits = centerHit ? 1 : 0;
          for (let k = 0; k < SUBSAMPLES.length; k += 2) {
            if (
              sampleKoi(
                x + SUBSAMPLES[k] * cw,
                y + SUBSAMPLES[k + 1] * ch,
                L,
                koi.pattern,
                finTipLeft,
                finTipRight
              )
            ) {
              hits++;
            }
          }
          if (hits === 0) continue;
          const coverage = hits / 5;

          const key =
            (hash3(Math.round(s * 42), Math.round(v / (cw * 0.85)), 91 + koi.id) *
              4294967295) >>>
            0;
          const isSolid = centerHit && coverage >= 0.4;
          const finalShade = isSolid
            ? clamp(
                shade + (hash3(c, r, Math.floor(simTime * 5)) - 0.5) * 0.05,
                0,
                1
              )
            : coverage;

          const isDark = themeRef.current === "dark";
          const k = 0.82 + 0.18 * finalShade;
          let baseR = isDark ? 248 : 212;
          let baseG = isDark ? 242 : 198;
          let baseB = isDark ? 228 : 178;
          let isBlackPatch = false;

          if (koi.pattern === "orange") {
            if (patch === 1) {
              baseR = isDark ? 255 : 242;
              baseG = isDark ? 138 : 112;
              baseB = isDark ? 61 : 34;
            } else if (patch === 2) {
              baseR = isDark ? 255 : 228;
              baseG = isDark ? 90 : 64;
              baseB = isDark ? 54 : 30;
            }
          } else {
            if (patch === 1) {
              // #1a1a1a black patch
              baseR = 26;
              baseG = 26;
              baseB = 26;
              isBlackPatch = true;
            } else if (patch === 2) {
              // #ffc24a gold patch
              baseR = isDark ? 255 : 235;
              baseG = isDark ? 194 : 162;
              baseB = isDark ? 74 : 26;
            }
          }

          const tileColor = isBlackPatch
            ? `rgb(${Math.round(26 + finalShade * 16)},${Math.round(26 + finalShade * 16)},${Math.round(26 + finalShade * 16)})`
            : `rgb(${Math.round(baseR * k)},${Math.round(baseG * k)},${Math.round(baseB * k)})`;

          if (!isSolid) {
            const set = coverage >= 0.4 ? EDGE_HEAVY : EDGE_LIGHT;
            layerCtx.fillStyle = isBlackPatch
              ? "#525252"
              : isDark
                ? tileColor
                : `rgb(${Math.round(baseR * k * 0.72)},${Math.round(baseG * k * 0.72)},${Math.round(baseB * k * 0.72)})`;
            layerCtx.fillText(
              set[(key >>> 8) % set.length],
              x + cw / 2,
              y + ch / 2 + 1
            );
            continue;
          }

          let glyph: string;
          if (flag === FLAG_EYE) {
            glyph = "o";
          } else if (flag === FLAG_RIDGE) {
            glyph = RIDGE_GLYPHS[(key >>> 8) % RIDGE_GLYPHS.length];
          } else if (flag === FLAG_FIN) {
            glyph = FIN_GLYPHS[(key >>> 8) % FIN_GLYPHS.length];
          } else {
            const jitter = ((key >>> 4) % 3) - 1;
            glyph =
              SKIN_RAMP[
                clamp(
                  Math.floor((1 - finalShade) * 8.99) + jitter,
                  0,
                  SKIN_RAMP.length - 1
                )
              ];
          }

          layerCtx.fillStyle = flag === FLAG_EYE ? "#1e1a18" : tileColor;
          layerCtx.fillRect(x + 1, y + 1, cw - 1, ch - 1);

          const tick = Math.floor(simTime * 2.2 + (key % 997) / 97);
          const roll = hash3(key, tick, 13);
          layerCtx.fillStyle =
            flag === FLAG_EYE
              ? "#fffdf6"
              : isBlackPatch
                ? roll < 0.12
                  ? "#ffc24a"
                  : "#d8dce6"
                : roll < 0.1
                  ? isDark
                    ? "#ffffff"
                    : "#5c4033"
                  : "#261812";
          layerCtx.fillText(glyph, x + cw / 2, y + ch / 2 + 1);
        }
      }
    };

    const drawFrame = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const bounds = {
        minX: width,
        minY: height,
        maxX: 0,
        maxY: 0,
      };

      layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layerCtx.font = cachedLayerFont;
      layerCtx.textAlign = "center";
      layerCtx.textBaseline = "middle";

      // Clear only previous frame's active area? Wait: clearing full layer only if needed,
      // or compute bounds first? Even faster: clear full layer via resize-free clearRect on tight bounds
      // by resetting layer with clearRect(0,0) once vs tight rect:
      layerCtx.save();
      layerCtx.setTransform(1, 0, 0, 1, 0, 0);
      layerCtx.clearRect(0, 0, layer.width, layer.height);
      layerCtx.restore();

      for (const k of kois) {
        drawOneKoiIntoLayer(k, bounds);
      }

      if (bounds.minX >= bounds.maxX || bounds.minY >= bounds.maxY) return;

      const pad = Math.ceil(16 * dpr);
      const sx = Math.max(0, Math.floor(bounds.minX * dpr) - pad);
      const sy = Math.max(0, Math.floor(bounds.minY * dpr) - pad);
      const ex = Math.min(layer.width, Math.ceil(bounds.maxX * dpr) + pad);
      const ey = Math.min(layer.height, Math.ceil(bounds.maxY * dpr) + pad);
      const sw = ex - sx;
      const sh = ey - sy;
      if (sw <= 0 || sh <= 0) return;

      const isDark = themeRef.current === "dark";
      ctx.save();
      ctx.globalAlpha = isDark ? 0.92 : 0.85;
      if (isDark) {
        ctx.shadowColor = "rgba(255, 210, 165, 0.34)";
        ctx.shadowBlur = Math.round(7 * dpr);
        ctx.drawImage(layer, sx, sy, sw, sh, sx, sy, sw, sh);
        ctx.shadowBlur = 0;
      }
      ctx.drawImage(layer, sx, sy, sw, sh, sx, sy, sw, sh);
      ctx.restore();

      // Fade both koi smoothly inside the content column while keeping them visible in light mode
      applyContentColumnFade(ctx, width, height, dpr, 820, 80, isDark ? 0.35 : 0.48);
    };

    const schedule = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (disposed || isHidden || isPaused) return;
      lastTs = performance.now();
      acc = 0;
      rafId = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      if (disposed || isHidden || isPaused) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.1, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      acc += dt;
      let steps = 0;
      while (acc >= STEP_DT && steps < MAX_STEPS) {
        simTime += STEP_DT;
        stepOneKoi(kois[0], kois[1], STEP_DT);
        stepOneKoi(kois[1], kois[0], STEP_DT);
        acc -= STEP_DT;
        steps++;
      }
      if (steps === MAX_STEPS) acc = 0;
      drawFrame();
      rafId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      isHidden = document.hidden;
      if (isHidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        schedule();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointer.x = x;
      pointer.y = y;
      pointer.active =
        e.pointerType !== "touch" &&
        x >= 0 &&
        y >= 0 &&
        x <= rect.width &&
        y <= rect.height;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const ro = new ResizeObserver(() => {
      resize();
      drawFrame();
    });
    ro.observe(canvas);

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);

    resize();
    drawFrame();
    document.fonts
      ?.load(`600 12px ${cachedFontFamily}`)
      .then(() => {
        if (!disposed) {
          cachedFontFamily =
            getComputedStyle(canvas).fontFamily || cachedFontFamily;
          cachedLayerFont = `600 ${Math.round(ch * 0.78)}px ${cachedFontFamily}`;
          drawFrame();
        }
      });
    schedule();

    engineRef.current = {
      setPaused: (nextPaused: boolean) => {
        isPaused = nextPaused;
        if (isPaused) {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
          drawFrame();
        } else {
          schedule();
        }
      },
      redraw: () => drawFrame(),
    };

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave
      );
      window.removeEventListener("blur", onPointerLeave);
      engineRef.current = null;
    };
  }, [sharksRef]);

  useEffect(() => {
    engineRef.current?.redraw();
  }, [theme]);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 pointer-events-none select-none"
    />
  );
}
