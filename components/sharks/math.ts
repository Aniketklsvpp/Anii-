/*
 * Adapted from https://github.com/stackedlol/ascii-sharks (MIT License)
 * Copyright (c) 2026 drewdi — see ./LICENSE for full license text.
 */

export const TAU = Math.PI * 2;

export const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;

export const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

export const randInt = (lo: number, hi: number) =>
  Math.floor(rand(lo, hi + 1));

export function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Shortest signed angle from a to b, in (-PI, PI]. */
export function angleDiff(a: number, b: number) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

/** Cheap integer hash -> [0, 1). Deterministic, so textures stay stable. */
export function hash3(x: number, y: number, z: number) {
  let h =
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const K1 = 1 / 260;
const K2 = 1 / 310;
const K3 = 1 / 190;
const CURRENT_SCALE = 3400;

/**
 * Divergence-free ocean current: the curl of a slowly drifting stream
 * function psi(x, y, t).
 */
export function current(
  x: number,
  y: number,
  t: number,
  out: { x: number; y: number }
) {
  const a = x * K1 + t * 0.07;
  const b = y * K2 - t * 0.05;
  const c = (x + y) * K3 + t * 0.11;
  out.x =
    (-K2 * Math.sin(a) * Math.sin(b) + 0.5 * K3 * Math.cos(c)) * CURRENT_SCALE;
  out.y =
    (-K1 * Math.cos(a) * Math.cos(b) - 0.5 * K3 * Math.cos(c)) * CURRENT_SCALE;
  return out;
}

/**
 * Smoothly fades a canvas layer to ~35% opacity behind the centered content column
 * (80px feathered edge), keeping full brightness in the left and right margins.
 */
export function applyContentColumnFade(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dpr: number,
  columnWidth = 820,
  fadeSpan = 80,
  innerAlpha = 0.35
) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "destination-in";

  const W = Math.round(width * dpr);
  const H = Math.round(height * dpr);
  const halfCol = (Math.min(columnWidth, width) * dpr) / 2;
  const halfFade = (fadeSpan * dpr) / 2;
  const cx = W / 2;

  const leftOuter = cx - halfCol - halfFade;
  const leftInner = cx - halfCol + halfFade;
  const rightInner = cx + halfCol - halfFade;
  const rightOuter = cx + halfCol + halfFade;

  if (W <= columnWidth * dpr || leftInner >= rightInner) {
    ctx.fillStyle = `rgba(255,255,255,${innerAlpha})`;
    ctx.fillRect(0, 0, W, H);
  } else {
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    const s0 = clamp(leftOuter / W, 0, 1);
    const s1 = clamp(leftInner / W, s0, 1);
    const s2 = clamp(rightInner / W, s1, 1);
    const s3 = clamp(rightOuter / W, s2, 1);

    grad.addColorStop(0, "rgba(255,255,255,1)");
    if (s0 > 0) grad.addColorStop(s0, "rgba(255,255,255,1)");
    grad.addColorStop(s1, `rgba(255,255,255,${innerAlpha})`);
    grad.addColorStop(s2, `rgba(255,255,255,${innerAlpha})`);
    if (s3 < 1) grad.addColorStop(s3, "rgba(255,255,255,1)");
    grad.addColorStop(1, "rgba(255,255,255,1)");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();
}
