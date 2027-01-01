/*
 * Adapted from https://github.com/stackedlol/ascii-sharks (MIT License)
 * Copyright (c) 2026 drewdi — see ./sharks/LICENSE for full license text.
 */

"use client";

import { useEffect, useRef } from "react";
import { usePortfolio, type ThemeMode } from "@/components/PortfolioProvider";
import { OceanEngine } from "@/components/sharks/engine";
import type { SharkSpec } from "@/components/sharks/world";

const DESKTOP_SHARKS: SharkSpec[] = [
  { kind: "classic", size: 1 },
  { kind: "classic", size: 0.74 },
];

const MOBILE_SHARKS: SharkSpec[] = [{ kind: "classic", size: 0.92 }];

const DESKTOP_FISH_COUNT = 26;
const MOBILE_FISH_COUNT = 12;

export default function SharkBackground() {
  const { theme, paused, sharksRef } = usePortfolio();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<OceanEngine | null>(null);
  const themeRef = useRef<ThemeMode>(theme);
  const pausedRef = useRef<boolean>(paused);
  const isMobileRef = useRef<boolean>(false);

  themeRef.current = theme;
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobile = window.innerWidth < 768;
    isMobileRef.current = isMobile;

    let initialPaused = pausedRef.current;
    try {
      const storedPaused = localStorage.getItem("portfolio-paused");
      if (storedPaused === "true") initialPaused = true;
      else if (storedPaused === "false") initialPaused = false;
    } catch {
      // Ignore storage failures
    }

    const engine = new OceanEngine(
      canvas,
      isMobile ? MOBILE_SHARKS : DESKTOP_SHARKS,
      {
        theme: themeRef.current,
        fish: isMobile ? MOBILE_FISH_COUNT : DESKTOP_FISH_COUNT,
        paused: initialPaused,
        clearCentre: true,
        contain: false,
      }
    );
    engineRef.current = engine;
    sharksRef.current = engine.world.sharks;

    const handleResize = () => {
      const mobileNow = window.innerWidth < 768;
      if (mobileNow !== isMobileRef.current) {
        isMobileRef.current = mobileNow;
        engine.setRoster(
          mobileNow ? MOBILE_SHARKS : DESKTOP_SHARKS,
          mobileNow ? MOBILE_FISH_COUNT : DESKTOP_FISH_COUNT
        );
        sharksRef.current = engine.world.sharks;
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      sharksRef.current = [];
      engine.destroy();
      engineRef.current = null;
    };
  }, [sharksRef]);

  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-no-scramble
      className="fixed inset-0 w-full h-full z-0 pointer-events-none select-none"
    />
  );
}
