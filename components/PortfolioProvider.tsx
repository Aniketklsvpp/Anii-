"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import type { Shark } from "@/components/sharks/world";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "portfolio-theme";
const PAUSED_STORAGE_KEY = "portfolio-paused";

interface PortfolioContextValue {
  theme: ThemeMode;
  paused: boolean;
  reducedMotion: boolean;
  mounted: boolean;
  sharksRef: MutableRefObject<readonly Shark[]>;
  toggleTheme: () => void;
  togglePaused: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [paused, setPaused] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);
  const sharksRef = useRef<readonly Shark[]>([]);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");

    try {
      const storedPaused = localStorage.getItem(PAUSED_STORAGE_KEY);
      if (storedPaused === "true") {
        setPaused(true);
      } else {
        setPaused(false);
      }
    } catch {
      setPaused(false);
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    motionQuery.addEventListener("change", onMotionChange);

    setMounted(true);

    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme: ThemeMode = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  };

  const togglePaused = () => {
    setPaused((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(PAUSED_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage failures in restricted contexts
      }
      return next;
    });
  };

  return (
    <PortfolioContext.Provider
      value={{
        theme,
        paused,
        reducedMotion,
        mounted,
        sharksRef,
        toggleTheme,
        togglePaused,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used inside PortfolioProvider");
  }
  return ctx;
}
