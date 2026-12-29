"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import FadeSection, { RevealItem } from "@/components/FadeSection";
import FloatingNav from "@/components/FloatingNav";
import { usePortfolio } from "@/components/PortfolioProvider";
import { PROFILE, isValidHttpUrl } from "@/data/portfolio";

function PauseCircleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]"
    >
      <circle cx="8" cy="8" r="6.75" stroke="currentColor" strokeWidth="1.25" />
      <line
        x1="6.35"
        y1="5.2"
        x2="6.35"
        y2="10.8"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <line
        x1="9.65"
        y1="5.2"
        x2="9.65"
        y2="10.8"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlayCircleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]"
    >
      <circle cx="8" cy="8" r="6.75" stroke="currentColor" strokeWidth="1.25" />
      <path d="M6.6 5.2L11 8L6.6 10.8V5.2Z" fill="currentColor" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 w-[15px] h-[15px] sm:w-[18px] sm:h-[18px]"
    >
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.25" />
      <path
        d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5M3.4 3.4L4.5 4.5M11.5 11.5L12.6 12.6M12.6 3.4L11.5 4.5M4.5 11.5L3.4 12.6"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 w-[15px] h-[15px] sm:w-[18px] sm:h-[18px]"
    >
      <path
        d="M13.2 9.8A5.4 5.4 0 0 1 6.2 2.8a5.5 5.5 0 1 0 7 7Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]"
    >
      <rect
        x="1.5"
        y="1.5"
        width="13"
        height="13"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <circle cx="5" cy="5.1" r="0.85" fill="currentColor" />
      <path
        d="M5 7.2V11.5M8 11.5V7.2M8 8.7C8 7.8 8.7 7.2 9.6 7.2C10.5 7.2 11.2 7.8 11.2 8.8V11.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0 w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 1.4a6.6 6.6 0 0 0-2.09 12.86c.33.06.45-.14.45-.32v-1.13c-1.83.4-2.22-.88-2.22-.88-.3-.76-.73-.96-.73-.96-.6-.41.04-.4.04-.4.66.05 1.01.68 1.01.68.59 1.01 1.54.72 1.92.55.06-.43.23-.72.42-.89-1.46-.16-3-.73-3-3.25 0-.72.26-1.31.68-1.77-.07-.17-.3-.84.06-1.75 0 0 .55-.18 1.81.68a6.3 6.3 0 0 1 3.3 0c1.26-.86 1.81-.68 1.81-.68.36.91.13 1.58.06 1.75.42.46.68 1.05.68 1.77 0 2.53-1.54 3.09-3.01 3.25.24.21.45.61.45 1.24v1.84c0 .18.12.39.46.32A6.6 6.6 0 0 0 8 1.4Z"
      />
    </svg>
  );
}

function AnthropicIcon() {
  return (
    <svg
      width="20"
      height="16"
      viewBox="0 0 24 16"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0 w-[18px] h-[15px] sm:w-[20px] sm:h-[16px]"
    >
      <path d="M9.6 2.2h2.2l4.1 11.6h-2.2l-1-2.9H7.8l-1 2.9H4.6l5-11.6Zm.7 3.5-1.6 4.5h3.2l-1.6-4.5Zm4.8-3.5h2.1l4.1 11.6h-2.1l-4.1-11.6Z" />
    </svg>
  );
}

function ChainLinkIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 w-[18px] h-[18px] ${className}`}
    >
      <path
        d="M7.5 10.5a3.75 3.75 0 0 0 5.3.2l2.1-2.1a3.75 3.75 0 0 0-5.3-5.3L8.4 4.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 7.5a3.75 3.75 0 0 0-5.3-.2L3.1 9.4a3.75 3.75 0 0 0 5.3 5.3l1.2-1.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TiledHeading({
  id,
  title,
  disableMotion,
}: {
  id: string;
  title: string;
  disableMotion: boolean;
}) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    if (disableMotion) {
      setTriggered(true);
      return;
    }

    const el = headingRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setTriggered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setTriggered(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [disableMotion]);

  const letters = title.split("");
  const cursorFadeDelayMs = letters.length * 70 + 1000;

  return (
    <h2
      ref={headingRef}
      id={id}
      aria-label={title}
      className="inline-flex flex-wrap items-center gap-0 select-none font-section font-bold text-[34px] sm:text-[46px] leading-none tracking-[-0.04em] lowercase text-[var(--text)]"
    >
      <span
        aria-hidden="true"
        className={`inline-block mr-1.5 sm:mr-2 w-[9px] h-[9px] sm:w-[12px] sm:h-[12px] rounded-full bg-current shrink-0 ${
          disableMotion
            ? "opacity-100 scale-100"
            : triggered
              ? "tile-pop tile-pop-active"
              : "tile-pop"
        }`}
      />

      {letters.map((char, idx) =>
        char === " " ? (
          <span key={`${id}-${idx}`} aria-hidden="true" className="w-2.5 sm:w-3.5" />
        ) : (
          <span
            key={`${id}-${idx}`}
            aria-hidden="true"
            style={
              disableMotion || !triggered
                ? undefined
                : { animationDelay: `${(idx + 1) * 70}ms` }
            }
            className={`inline-block ${
              disableMotion
                ? "opacity-100 scale-100"
                : triggered
                  ? "tile-pop tile-pop-active"
                  : "tile-pop"
            }`}
          >
            {char}
          </span>
        )
      )}

      {!disableMotion && triggered && (
        <span
          aria-hidden="true"
          style={
            {
              "--cursor-fade-delay": `${cursorFadeDelayMs + 70}ms`,
            } as CSSProperties
          }
          className="inline-block ml-1.5 w-[10px] h-[28px] sm:w-[12px] sm:h-[36px] rounded-[2px] bg-current heading-block-cursor heading-block-cursor-active"
        />
      )}
    </h2>
  );
}

const SKILLS = [
  {
    label: "languages",
    items: "python, java, javascript, typescript, sql",
  },
  {
    label: "web & backend",
    items:
      "next.js, react, node.js, fastapi, tailwind css, html, css, rest apis, jwt / role-based auth",
  },
  {
    label: "databases",
    items: "mysql, sqlite, mongodb",
  },
  {
    label: "ai",
    items:
      "machine learning, mcp (model context protocol), prompt-injection defense",
  },
  {
    label: "tools & core cs",
    items: "git, github, dsa, oop, dbms, os, computer networks",
  },
] as const;

const EDUCATION_ROWS = [
  {
    period: PROFILE.beYear,
    degree:
      "b.e. computer science engineering — bms institute of technology, bengaluru",
  },
  {
    period: "2020–2023",
    degree:
      "diploma in computer science engineering — kls shri vasantrao potdar polytechnic, belagavi",
  },
] as const;

export default function PortfolioClient() {
  const { theme, paused, mounted, toggleTheme, togglePaused } = usePortfolio();
  const [expandedProject, setExpandedProject] = useState<
    "tars" | "vega-miti" | "clutch" | "svayam" | null
  >(null);

  const disableUiMotion = false;
  const hasTarsUrl = isValidHttpUrl(PROFILE.tarsRepoUrl);

  const toggleProject = (id: "tars" | "vega-miti" | "clutch" | "svayam") => {
    setExpandedProject((prev) => (prev === id ? null : id));
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-3 focus:py-2 focus:text-sm focus:rounded focus:bg-[var(--bg)] focus:text-[var(--text)] focus:border focus:border-[var(--border)]"
      >
        Skip to content
      </a>

      {/* Very soft radial backdrop behind content column in dark mode */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none select-none transition-opacity duration-300"
        style={{ background: "var(--column-backdrop)" }}
      />

      <div
        id="top"
        className="relative max-w-[820px] mx-auto px-6 pt-8 pb-32 sm:pt-12 leading-[1.6]"
      >
        {/* Top Header (not sticky) */}
        <header className="flex items-center justify-between text-[15px] sm:text-[18px] mb-20 sm:mb-28">
          <a
            href="#top"
            className="portfolio-link tracking-tight font-medium"
          >
            [ aniket ]
          </a>

          <div className="flex items-center gap-2.5 sm:gap-3 text-muted">
            <a
              href="https://www.linkedin.com/in/aniket-hubballi"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              title="LinkedIn"
              className="inline-flex items-center justify-center p-1 hover:text-[var(--text)] hover:scale-110 transition-[transform,color] duration-200"
            >
              <LinkedInIcon />
            </a>

            <a
              href="https://github.com/Aniketklsvpp"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              title="GitHub"
              className="inline-flex items-center justify-center p-1 hover:text-[var(--text)] hover:scale-110 transition-[transform,color] duration-200"
            >
              <GitHubIcon />
            </a>

            <span aria-hidden="true" className="opacity-35 select-none">
              |
            </span>

            <button
              type="button"
              onClick={togglePaused}
              aria-pressed={paused}
              aria-label={
                paused
                  ? "Play background shark animation"
                  : "Pause background shark animation"
              }
              title={paused ? "Play animation" : "Pause animation"}
              className="inline-flex items-center justify-center p-1 hover:text-[var(--text)] hover:scale-110 transition-[transform,color] duration-200 cursor-pointer"
            >
              {paused ? <PlayCircleIcon /> : <PauseCircleIcon />}
            </button>

            <span aria-hidden="true" className="opacity-35 select-none">
              |
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="inline-flex items-center gap-1.5 py-0.5 hover:text-[var(--text)] hover:scale-110 transition-[transform,color] duration-200 cursor-pointer"
            >
              {!mounted || theme === "dark" ? (
                <>
                  <MoonIcon />
                  <span>dark</span>
                </>
              ) : (
                <>
                  <SunIcon />
                  <span>light</span>
                </>
              )}
            </button>
          </div>
        </header>

        <main id="main-content" className="space-y-24 sm:space-y-28">
          {/* Hero */}
          <section aria-label="Introduction" className="space-y-4">
            <h1 className="font-signature text-[72px] sm:text-[120px] leading-[0.95] font-normal text-[var(--text)] tracking-normal select-none">
              <span className="relative inline-block">
                <span
                  className={`inline-block pr-2 ${
                    disableUiMotion ? "" : "hero-name-write"
                  }`}
                >
                  Aniket
                </span>
                {!disableUiMotion && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 overflow-hidden pointer-events-none hero-cursor-fade"
                  >
                    <span className="block w-full h-full hero-cursor-track">
                      <span className="absolute right-0 top-[20%] h-[58%] w-[2px] bg-[var(--text)] cursor-blink" />
                    </span>
                  </span>
                )}
              </span>
            </h1>

            <p
              className={`text-[15px] sm:text-[18px] leading-[1.6] text-muted ${
                disableUiMotion ? "" : "hero-stagger-1"
              }`}
            >
              you can call me Anii
            </p>

            <p
              className={`text-[22px] sm:text-[30px] leading-[1.45] font-normal tracking-tight pt-2 ${
                disableUiMotion ? "" : "hero-stagger-2"
              }`}
            >
              building apps and websites with AI — and learning how it all
              works underneath.
            </p>

            <p
              className={`text-[15px] sm:text-[18px] leading-[1.6] text-muted pt-1 ${
                disableUiMotion ? "" : "hero-stagger-3"
              }`}
            >
              computer science @ BMSIT, Bengaluru.
            </p>
          </section>

          {/* Projects */}
          <FadeSection
            id="projects"
            ariaLabelledBy="projects-heading"
            disableMotion={disableUiMotion}
            className="space-y-6"
          >
            <TiledHeading
              id="projects-heading"
              title="projects"
              disableMotion={disableUiMotion}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 items-start">
              {/* 1. tars */}
              <RevealItem index={0}>
                <div
                  onClick={() => toggleProject("tars")}
                  className="py-6 table-row-interactive group cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      aria-expanded={expandedProject === "tars"}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleProject("tars");
                      }}
                      className="flex-1 text-left cursor-pointer"
                    >
                      <span className="font-heading font-normal text-[22px] sm:text-[24px] lowercase leading-snug project-title-underline">
                        tars
                      </span>
                      <span className="block text-[15px] text-muted lowercase mt-1">
                        ai security / mcp
                      </span>
                    </button>

                    {hasTarsUrl && (
                      <a
                        href={PROFILE.tarsRepoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label="Open TARS repository"
                        title="Open TARS link"
                        className="text-muted group-hover:text-[var(--text)] hover:text-[var(--text)] group-hover:translate-x-[2px] transition-[transform,color] duration-200 p-1 shrink-0"
                      >
                        <ChainLinkIcon />
                      </a>
                    )}
                  </div>

                  <div
                    className={`grid ${
                      disableUiMotion
                        ? ""
                        : "transition-[grid-template-rows,opacity] duration-300 ease-out"
                    } ${
                      expandedProject === "tars"
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pt-4 space-y-2 text-[15px] leading-[1.6]">
                        <p>
                          Runtime security gateway that checks AI agent tool
                          calls and blocks unsafe actions like prompt injection
                          and path traversal.
                        </p>
                        <p className="text-muted">
                          team project · my role: {PROFILE.tarsRole}
                        </p>
                        <p className="text-muted">
                          tech: mcp, sqlite, sse, machine learning
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </RevealItem>

              {/* 2. vega-miti */}
              <RevealItem index={1}>
                <div
                  onClick={() => toggleProject("vega-miti")}
                  className="py-6 table-row-interactive group cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      aria-expanded={expandedProject === "vega-miti"}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleProject("vega-miti");
                      }}
                      className="flex-1 text-left cursor-pointer"
                    >
                      <span className="font-heading font-normal text-[22px] sm:text-[24px] lowercase leading-snug project-title-underline">
                        vega-miti
                      </span>
                      <span className="block text-[15px] text-muted lowercase mt-1">
                        ml / disaster intelligence
                      </span>
                    </button>

                    <a
                      href="https://vega-miti.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Open Vega-Miti live site"
                      title="Open Vega-Miti live site"
                      className="text-muted group-hover:text-[var(--text)] hover:text-[var(--text)] group-hover:translate-x-[2px] transition-[transform,color] duration-200 p-1 shrink-0"
                    >
                      <ChainLinkIcon />
                    </a>
                  </div>

                  <div
                    className={`grid ${
                      disableUiMotion
                        ? ""
                        : "transition-[grid-template-rows,opacity] duration-300 ease-out"
                    } ${
                      expandedProject === "vega-miti"
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pt-4 space-y-2 text-[15px] leading-[1.6]">
                        <p>
                          ML-powered flood intelligence platform that forecasts
                          river discharge, classifies flood risk and replays
                          real flood events.
                        </p>
                        <p className="text-muted">
                          tech: python, fastapi, machine learning, rest apis
                        </p>
                        <p>
                          <a
                            href="https://github.com/Aniketklsvpp/Vega_miti"
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="portfolio-accent-link"
                          >
                            code ↗
                          </a>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </RevealItem>

              {/* 3. clutch */}
              <RevealItem index={2}>
                <div
                  id="project-clutch"
                  onClick={() => toggleProject("clutch")}
                  className="scroll-mt-12 py-6 table-row-interactive group cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      aria-expanded={expandedProject === "clutch"}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleProject("clutch");
                      }}
                      className="flex-1 text-left cursor-pointer"
                    >
                      <span className="font-heading font-normal text-[22px] sm:text-[24px] lowercase leading-snug project-title-underline">
                        clutch
                      </span>
                      <span className="block text-[15px] text-muted lowercase mt-1">
                        full-stack / hackathon finalist
                      </span>
                    </button>

                    <a
                      href="https://github.com/mominabrarm/CLUTCH"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Open CLUTCH repository"
                      title="Open CLUTCH code"
                      className="text-muted group-hover:text-[var(--text)] hover:text-[var(--text)] group-hover:translate-x-[2px] transition-[transform,color] duration-200 p-1 shrink-0"
                    >
                      <ChainLinkIcon />
                    </a>
                  </div>

                  <div
                    className={`grid ${
                      disableUiMotion
                        ? ""
                        : "transition-[grid-template-rows,opacity] duration-300 ease-out"
                    } ${
                      expandedProject === "clutch"
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pt-4 space-y-2 text-[15px] leading-[1.6]">
                        <p>
                          Driving school management platform with booking that
                          can never double-book an instructor, car or learner,
                          plus progress tracking, licence deadline checks, fleet
                          management and GST invoicing.
                        </p>
                        <p className="text-muted">
                          team project · odoo x make-a-ton 9.0 finalist · my
                          role: built the overall UI
                        </p>
                        <p className="text-muted">
                          tech: next.js, typescript, postgresql, prisma, zod,
                          sse, docker
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </RevealItem>

              {/* 4. svayam */}
              <RevealItem index={3}>
                <div
                  onClick={() => toggleProject("svayam")}
                  className="py-6 table-row-interactive group cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      aria-expanded={expandedProject === "svayam"}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleProject("svayam");
                      }}
                      className="flex-1 text-left cursor-pointer"
                    >
                      <span className="font-heading font-normal text-[22px] sm:text-[24px] lowercase leading-snug project-title-underline">
                        svayam
                      </span>
                      <span className="block text-[15px] text-muted lowercase mt-1">
                        ai / health &amp; wellbeing
                      </span>
                    </button>

                    <a
                      href="https://github.com/mominabrarm/SVAYAM"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Open SVAYAM repository"
                      title="Open SVAYAM code"
                      className="text-muted group-hover:text-[var(--text)] hover:text-[var(--text)] group-hover:translate-x-[2px] transition-[transform,color] duration-200 p-1 shrink-0"
                    >
                      <ChainLinkIcon />
                    </a>
                  </div>

                  <div
                    className={`grid ${
                      disableUiMotion
                        ? ""
                        : "transition-[grid-template-rows,opacity] duration-300 ease-out"
                    } ${
                      expandedProject === "svayam"
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pt-4 space-y-2 text-[15px] leading-[1.6]">
                        <p>
                          Voice-first, privacy-first companion that connects
                          your sleep, steps and heart rate to how you feel and
                          what&apos;s coming up, then gives gentle guidance and
                          reminders. All data stays on your device.
                        </p>
                        <p className="text-muted">
                          team project · wHACKiest 2026 · my role: built the UI
                          and the core app logic
                        </p>
                        <p className="text-muted">
                          tech: react, typescript, vite, tailwind css, recharts,
                          web speech api, elevenlabs
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </RevealItem>
            </div>
          </FadeSection>

          {/* Experience */}
          <FadeSection
            id="experience"
            ariaLabelledBy="experience-heading"
            disableMotion={disableUiMotion}
            className="space-y-4"
          >
            <TiledHeading
              id="experience-heading"
              title="experience"
              disableMotion={disableUiMotion}
            />

            <div>
              <RevealItem index={0}>
                <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6 py-7 table-row-interactive">
                  <div className="text-[14px] sm:text-[16px] text-muted leading-[1.6]">
                    mar 2026
                  </div>
                  <div className="text-[16px] sm:text-[18px] leading-[1.6]">
                    <strong className="font-semibold text-[var(--link)]">
                      ux design intern
                    </strong>{" "}
                    · future interns (remote) — designed user interfaces in
                    figma.
                  </div>
                </div>
              </RevealItem>

              <RevealItem index={1}>
                <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6 py-7 table-row-interactive">
                  <div className="text-[14px] sm:text-[16px] text-muted leading-[1.6]">
                    apr 2026 – present
                  </div>
                  <div className="text-[16px] sm:text-[18px] leading-[1.6]">
                    <strong className="font-semibold text-[var(--link)]">
                      head of digital media
                    </strong>{" "}
                    · web3 club, bmsit&amp;m — lead the club&apos;s social
                    media and digital content.
                  </div>
                </div>
              </RevealItem>
            </div>
          </FadeSection>

          {/* Recognition */}
          <FadeSection
            id="recognition"
            ariaLabelledBy="recognition-heading"
            disableMotion={disableUiMotion}
            className="space-y-4"
          >
            <TiledHeading
              id="recognition-heading"
              title="recognition"
              disableMotion={disableUiMotion}
            />

            <div>
              <RevealItem index={0}>
                <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6 py-7 table-row-interactive">
                  <div className="text-[14px] sm:text-[16px] text-muted leading-[1.6]">
                    2026
                  </div>
                  <div className="text-[16px] sm:text-[18px] leading-[1.6]">
                    <strong className="font-semibold text-[var(--link)]">
                      odoo x make-a-ton 9.0 — finalist
                    </strong>{" "}
                    · built the overall UI for{" "}
                    <a
                      href="#project-clutch"
                      onClick={(e) => {
                        e.preventDefault();
                        setExpandedProject("clutch");
                        document
                          .getElementById("project-clutch")
                          ?.scrollIntoView({
                            behavior: disableUiMotion ? "auto" : "smooth",
                            block: "start",
                          });
                      }}
                      className="portfolio-accent-link"
                    >
                      CLUTCH
                    </a>
                    , a team-built driving school management platform.
                  </div>
                </div>
              </RevealItem>

              <RevealItem index={1}>
                <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6 py-7 table-row-interactive">
                  <div className="text-[14px] sm:text-[16px] text-muted leading-[1.6]">
                    feb 2026
                  </div>
                  <div className="text-[16px] sm:text-[18px] leading-[1.6]">
                    deloitte australia —{" "}
                    <a
                      href="https://www.theforage.com/completion-certificates/9PBTqmSxAf6zZTseP/E9pA6qsdbeyEkp3ti_9PBTqmSxAf6zZTseP_694062637230b7d0591d1ad7_1772037223366_completion_certificate.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portfolio-accent-link"
                    >
                      cyber job simulation
                    </a>{" "}
                    · forage
                  </div>
                </div>
              </RevealItem>
            </div>
          </FadeSection>

          {/* Licenses & Certifications */}
          <FadeSection
            id="certifications"
            ariaLabelledBy="certifications-heading"
            disableMotion={disableUiMotion}
            className="space-y-4"
          >
            <TiledHeading
              id="certifications-heading"
              title="licenses & certifications"
              disableMotion={disableUiMotion}
            />

            <div>
              <RevealItem index={0}>
                <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6 py-7 table-row-interactive">
                  <div className="inline-flex items-center gap-2 text-[14px] sm:text-[16px] text-muted leading-[1.6]">
                    <AnthropicIcon />
                    <span>anthropic</span>
                  </div>
                  <div className="text-[16px] sm:text-[18px] leading-[1.6]">
                    <a
                      href="https://verify.skilljar.com/c/rb9sevfnhpbt"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portfolio-accent-link"
                    >
                      Certificate of Completion: AI Fluency Framework &amp;
                      Foundations
                    </a>
                  </div>
                </div>
              </RevealItem>

              <RevealItem index={1}>
                <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6 py-7 table-row-interactive">
                  <div className="inline-flex items-center gap-2 text-[14px] sm:text-[16px] text-muted leading-[1.6]">
                    <LinkedInIcon />
                    <span>linkedin</span>
                  </div>
                  <div className="text-[16px] sm:text-[18px] leading-[1.6]">
                    What Is Generative AI
                  </div>
                </div>
              </RevealItem>
            </div>
          </FadeSection>

          {/* Skills */}
          <FadeSection
            id="skills"
            ariaLabelledBy="skills-heading"
            disableMotion={disableUiMotion}
            className="space-y-4"
          >
            <TiledHeading
              id="skills-heading"
              title="skills"
              disableMotion={disableUiMotion}
            />

            <div>
              {SKILLS.map((group, idx) => (
                <RevealItem key={group.label} index={idx}>
                  <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6 py-7 table-row-interactive">
                    <div className="text-[14px] sm:text-[16px] text-muted lowercase leading-[1.6]">
                      {group.label}
                    </div>
                    <div className="text-[16px] sm:text-[18px] lowercase leading-[1.6]">
                      {group.items}
                    </div>
                  </div>
                </RevealItem>
              ))}
            </div>
          </FadeSection>

          {/* Education */}
          <FadeSection
            id="education"
            ariaLabelledBy="education-heading"
            disableMotion={disableUiMotion}
            className="space-y-4"
          >
            <TiledHeading
              id="education-heading"
              title="education"
              disableMotion={disableUiMotion}
            />

            <div>
              {EDUCATION_ROWS.map((row, idx) => (
                <RevealItem key={row.degree} index={idx}>
                  <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6 py-7 table-row-interactive">
                    <div className="text-[14px] sm:text-[16px] text-muted leading-[1.6]">
                      {row.period}
                    </div>
                    <div className="text-[16px] sm:text-[18px] lowercase leading-[1.6]">
                      {row.degree}
                    </div>
                  </div>
                </RevealItem>
              ))}
            </div>
          </FadeSection>

          {/* Contact */}
          <FadeSection
            id="contact"
            ariaLabelledBy="contact-heading"
            disableMotion={disableUiMotion}
            className="space-y-6"
          >
            <TiledHeading
              id="contact-heading"
              title="contact"
              disableMotion={disableUiMotion}
            />

            <RevealItem index={0}>
              <div className="space-y-1 text-[16px] sm:text-[18px] leading-[1.6]">
                <p>open to QA testing internships and web development roles.</p>
                <p className="text-muted">
                  looking to hire or just want to say hi? reach out to me.
                </p>
              </div>
            </RevealItem>

            <RevealItem index={1}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[16px] sm:text-[18px] leading-[1.6]">
                <a
                  href="mailto:hubballianiket@gmail.com"
                  className="portfolio-accent-link"
                >
                  hubballianiket@gmail.com
                </a>
                <span aria-hidden="true" className="text-muted opacity-60">
                  ·
                </span>
                <a
                  href="https://www.linkedin.com/in/aniket-hubballi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-accent-link"
                >
                  linkedin
                </a>
                <span aria-hidden="true" className="text-muted opacity-60">
                  ·
                </span>
                <a
                  href="https://github.com/Aniketklsvpp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-accent-link"
                >
                  github
                </a>
              </div>
            </RevealItem>
          </FadeSection>
        </main>

        {/* Footer */}
        <footer className="mt-24 sm:mt-28 text-center text-[13px] sm:text-[14px] leading-[1.6] text-muted">
          © 2026 Aniket Hubballi · background animation by{" "}
          <a
            href="https://github.com/stackedlol/ascii-sharks"
            target="_blank"
            rel="noopener noreferrer"
            className="portfolio-link"
          >
            stackedlol
          </a>
        </footer>
      </div>

      <FloatingNav disableSmoothScroll={disableUiMotion} />
    </>
  );
}
