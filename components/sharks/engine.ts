/*
 * Adapted from https://github.com/stackedlol/ascii-sharks (MIT License)
 * Copyright (c) 2026 drewdi — see ./LICENSE for full license text.
 */

import { AsciiRenderer, type Theme } from "./renderer";
import { World, type SharkSpec } from "./world";

const STEP = 1 / 60;
const MAX_STEPS = 4;

export interface OceanOptions {
  fish?: number;
  theme?: Theme;
  pointer?: boolean;
  paused?: boolean;
  clearCentre?: boolean;
  contain?: boolean;
}

/**
 * Wires World + AsciiRenderer to a canvas: fixed-timestep rAF loop, resize,
 * pointer input, explicit pause toggle, and automatic pause/resume on hidden tab.
 */
export class OceanEngine {
  readonly world: World;
  readonly renderer: AsciiRenderer;
  private raf = 0;
  private last = 0;
  private acc = 0;
  private hidden = false;
  private offscreen = false;
  private paused = false;
  private pointer: boolean;
  private resizeObserver: ResizeObserver;
  private intersectionObserver: IntersectionObserver | null = null;
  private disposed = false;

  constructor(
    private canvas: HTMLCanvasElement,
    sharks?: SharkSpec[],
    options: OceanOptions = {}
  ) {
    this.world = new World(
      sharks,
      options.fish,
      options.clearCentre ?? true,
      options.contain ?? false
    );
    this.renderer = new AsciiRenderer(canvas);
    this.renderer.setFontFamily(getComputedStyle(canvas).fontFamily);
    this.renderer.setTheme(options.theme ?? "dark");
    this.paused = options.paused ?? false;
    this.pointer = options.pointer ?? true;
    this.hidden = document.hidden;

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);

    if (typeof IntersectionObserver !== "undefined") {
      this.intersectionObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          this.offscreen = !entry.isIntersecting;
          if (this.offscreen) {
            if (this.raf) {
              cancelAnimationFrame(this.raf);
              this.raf = 0;
            }
          } else {
            this.schedule();
          }
        }
      });
      this.intersectionObserver.observe(canvas);
    }

    document.addEventListener("visibilitychange", this.onVisibilityChange);
    if (this.pointer) {
      window.addEventListener("pointermove", this.onPointerMove, {
        passive: true,
      });
      window.addEventListener("pointerdown", this.onPointerDown, {
        passive: true,
      });
      document.documentElement.addEventListener(
        "pointerleave",
        this.onPointerLeave
      );
      window.addEventListener("blur", this.onPointerLeave);
    }

    this.resize();
    this.drawStill();
    document.fonts
      ?.load(`600 16px ${getComputedStyle(canvas).fontFamily}`)
      .then(() => {
        if (!this.disposed && this.paused) {
          this.renderer.render(this.world, STEP);
        }
      });
    this.schedule();
  }

  destroy() {
    this.disposed = true;
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    this.resizeObserver.disconnect();
    this.intersectionObserver?.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerdown", this.onPointerDown);
    document.documentElement.removeEventListener(
      "pointerleave",
      this.onPointerLeave
    );
    window.removeEventListener("blur", this.onPointerLeave);
  }

  setTheme(theme: Theme) {
    this.renderer.setTheme(theme);
    if (this.paused) {
      this.renderer.render(this.world, STEP);
    }
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (this.paused) {
      if (this.raf) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      }
      // Freeze the current frame without clearing
      this.renderer.render(this.world, STEP);
    } else {
      this.schedule();
    }
  }

  setRoster(sharks: SharkSpec[], fishCount?: number) {
    this.world.configure(sharks, fishCount);
    this.drawStill();
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    const width = rect.width >= 1 ? rect.width : window.innerWidth;
    const height = rect.height >= 1 ? rect.height : window.innerHeight;
    if (width < 1 || height < 1) return;
    const dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);
    this.renderer.resize(width, height, dpr);
    this.world.resize(
      width,
      height,
      this.renderer.cellWidth,
      this.renderer.cellHeight
    );
    if (this.paused) {
      this.renderer.render(this.world, STEP);
    }
  }

  private schedule() {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    if (this.disposed || this.hidden || this.offscreen || this.paused) return;
    this.last = performance.now();
    this.acc = 0;
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    if (this.disposed || this.hidden || this.offscreen || this.paused) {
      this.raf = 0;
      return;
    }
    const dt = Math.min(0.1, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.acc += dt;
    let steps = 0;
    while (this.acc >= STEP && steps < MAX_STEPS) {
      this.world.step(STEP);
      this.acc -= STEP;
      steps++;
    }
    if (steps === MAX_STEPS) this.acc = 0;
    this.renderer.render(this.world, dt || STEP);
    this.raf = requestAnimationFrame(this.frame);
  };

  private drawStill() {
    if (this.world.width < 1 || this.world.height < 1) return;
    if (this.world.time < 4) {
      for (let i = 0; i < 240; i++) this.world.step(STEP);
    }
    this.renderer.render(this.world, STEP);
  }

  private onVisibilityChange = () => {
    this.hidden = document.hidden;
    if (this.hidden) {
      if (this.raf) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      }
    } else {
      this.schedule();
    }
  };

  private toLocal(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
    return { x, y, inside };
  }

  private onPointerMove = (e: PointerEvent) => {
    const { x, y, inside } = this.toLocal(e);
    const p = this.world.pointer;
    p.x = x;
    p.y = y;
    p.active = inside && e.pointerType !== "touch";
  };

  private onPointerDown = (e: PointerEvent) => {
    const { x, y, inside } = this.toLocal(e);
    if (inside && !this.paused) this.world.splash(x, y);
  };

  private onPointerLeave = () => {
    this.world.pointer.active = false;
  };
}
