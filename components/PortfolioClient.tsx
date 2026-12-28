"use client";

import FadeSection from "@/components/FadeSection";
import FloatingNav from "@/components/FloatingNav";
import { usePortfolio } from "@/components/PortfolioProvider";
import { PROFILE, isValidHttpUrl } from "@/data/portfolio";

function PauseCircleIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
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
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="8" cy="8" r="6.75" stroke="currentColor" strokeWidth="1.25" />
      <path d="M6.6 5.2L11 8L6.6 10.8V5.2Z" fill="currentColor" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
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
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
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

function TiledHeading({ id, title }: { id: string; title: string }) {
  return (
    <h2
      id={id}
      aria-label={title}
      className="inline-flex flex-wrap items-center gap-[2px] select-none"
    >
      {title.split("").map((char, idx) => (
        <span
          key={`${id}-${idx}`}
          aria-hidden="true"
          className="inline-flex items-center justify-center w-[30px] h-[30px] rounded-[3px] font-bold text-sm lowercase bg-[var(--tile-bg)] text-[var(--tile-text)] [text-shadow:none]"
        >
          {char}
        </span>
      ))}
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
      "next.js, react, node.js, fastapi, tailwind css, html, css, rest apis",
  },
  {
    label: "databases & ai",
    items:
      "mysql, sqlite, mongodb, machine learning, mcp, prompt-injection defense",
  },
  {
    label: "tools & core cs",
    items:
      "git, github, vs code, dsa, oop, dbms, os, computer networks, jwt / role-based auth",
  },
] as const;

export default function PortfolioClient() {
  const { theme, paused, reducedMotion, mounted, toggleTheme, togglePaused } =
    usePortfolio();

  const disableMotion = paused || reducedMotion;
  const hasTarsUrl = isValidHttpUrl(PROFILE.tarsRepoUrl);
  const hasLinkedinUrl = isValidHttpUrl(PROFILE.linkedinUrl);

  const educationRows = [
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
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-3 focus:py-2 focus:text-xs focus:rounded focus:bg-[var(--bg)] focus:text-[var(--text)] focus:border focus:border-[var(--border)]"
      >
        Skip to content
      </a>

      <div
        id="top"
        className="max-w-[680px] mx-auto px-6 pt-8 pb-28 sm:pt-12"
      >
        {/* Top Header (not sticky) */}
        <header className="flex items-center justify-between text-xs sm:text-sm mb-20 sm:mb-28">
          <a
            href="#top"
            className="portfolio-link tracking-tight font-medium"
          >
            [ aniket ]
          </a>

          <div className="flex items-center gap-3 text-muted">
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
              className="inline-flex items-center justify-center p-1 hover:text-[var(--text)] transition-colors cursor-pointer"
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
              className="inline-flex items-center gap-1.5 py-0.5 hover:text-[var(--text)] transition-colors cursor-pointer"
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
            <h1 className="font-signature text-[64px] sm:text-[96px] leading-[0.95] font-normal text-[var(--text)] tracking-normal select-none">
              Aniket
            </h1>

            <p className="text-xs sm:text-sm text-muted">
              you can call me &quot;ani&quot;
            </p>

            <p className="text-[22px] sm:text-[25px] leading-[1.38] font-normal tracking-tight pt-2">
              AI systems, security, and building things that actually work.
            </p>

            <p className="text-xs sm:text-sm text-muted pt-1">
              computer science @ BMSIT, Bengaluru.
            </p>
          </section>

          {/* Projects */}
          <FadeSection
            id="projects"
            ariaLabelledBy="projects-heading"
            disableMotion={disableMotion}
            className="space-y-8"
          >
            <TiledHeading id="projects-heading" title="projects" />

            <ul className="space-y-10 list-none p-0 m-0">
              {/* Project 1: TARS */}
              <li className="space-y-2.5">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  {hasTarsUrl ? (
                    <a
                      href={PROFILE.tarsRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portfolio-link font-bold text-base"
                    >
                      TARS
                    </a>
                  ) : (
                    <span className="font-bold text-base">TARS</span>
                  )}
                  <span className="text-xs text-muted">
                    — AI Security / MCP
                  </span>
                  <span className="text-[11px] text-muted border border-[var(--border)] rounded px-1.5 py-0.5">
                    team project
                  </span>
                </div>

                <p className="text-sm leading-relaxed">
                  A runtime security gateway for the Model Context Protocol
                  (MCP). Intercepts AI agent tool calls and makes deterministic
                  ALLOW / BLOCK / REQUIRE_APPROVAL decisions against verified
                  tool contracts and schemas. Detects path traversal and prompt
                  injection in real time, redacts secrets, and keeps
                  SQLite-backed audit logs with live SSE event streaming.
                  Includes an ML risk-scoring service (LOW / MEDIUM / HIGH)
                  running in shadow mode.
                </p>

                <p className="text-xs leading-relaxed">
                  <span className="text-muted">My role:</span>{" "}
                  {PROFILE.tarsRole}
                </p>

                <p className="text-xs text-muted leading-relaxed">
                  Tech: {PROFILE.tarsLanguage}, MCP, SQLite, SSE, Machine
                  Learning
                </p>

                <p className="text-xs leading-relaxed">
                  <span className="text-muted">Link:</span>{" "}
                  {hasTarsUrl ? (
                    <a
                      href={PROFILE.tarsRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portfolio-link"
                    >
                      {PROFILE.tarsRepoUrl}
                    </a>
                  ) : (
                    <span>{PROFILE.tarsRepoUrl}</span>
                  )}
                </p>
              </li>

              {/* Project 2: Vega-Miti */}
              <li className="space-y-2.5">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <a
                    href="https://vega-miti.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portfolio-link font-bold text-base"
                  >
                    Vega-Miti
                  </a>
                  <span className="text-xs text-muted">
                    — ML / Disaster Intelligence
                  </span>
                </div>

                <p className="text-sm leading-relaxed">
                  Flood intelligence platform: ML river-discharge forecasting,
                  WATCH / WARNING / CRITICAL risk classification, a simulated
                  swarm of 6 monitoring agents with A* pathfinding, and replays
                  of real floods (Yamuna, Delhi 2023). Built on USGS + NASA
                  POWER data across 22 stations.
                </p>

                <p className="text-xs text-muted leading-relaxed">
                  Tech: Python, FastAPI, Machine Learning, REST APIs (25
                  endpoints, 84 tests)
                </p>

                <p className="text-xs leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>
                    <span className="text-muted">Live:</span>{" "}
                    <a
                      href="https://vega-miti.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portfolio-link break-all"
                    >
                      https://vega-miti.vercel.app
                    </a>
                  </span>
                  <span aria-hidden="true" className="text-muted opacity-50">
                    |
                  </span>
                  <span>
                    <span className="text-muted">Code:</span>{" "}
                    <a
                      href="https://github.com/Aniketklsvpp/Vega_miti"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portfolio-link break-all"
                    >
                      https://github.com/Aniketklsvpp/Vega_miti
                    </a>
                  </span>
                </p>
              </li>

              {/* More on GitHub */}
              <li>
                <a
                  href="https://github.com/Aniketklsvpp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-link text-sm text-muted hover:text-[var(--text)] transition-colors"
                >
                  more on GitHub →
                </a>
              </li>
            </ul>
          </FadeSection>

          {/* Skills */}
          <FadeSection
            id="skills"
            ariaLabelledBy="skills-heading"
            disableMotion={disableMotion}
            className="space-y-4"
          >
            <TiledHeading id="skills-heading" title="skills" />

            <div className="divide-y divide-[var(--divider)]">
              {SKILLS.map((group) => (
                <div
                  key={group.label}
                  className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-2 sm:gap-6 py-7"
                >
                  <div className="text-[13px] text-muted lowercase leading-relaxed">
                    {group.label}
                  </div>
                  <div className="text-[15px] lowercase leading-relaxed">
                    {group.items}
                  </div>
                </div>
              ))}
            </div>
          </FadeSection>

          {/* Education */}
          <FadeSection
            id="education"
            ariaLabelledBy="education-heading"
            disableMotion={disableMotion}
            className="space-y-4"
          >
            <TiledHeading id="education-heading" title="education" />

            <div className="divide-y divide-[var(--divider)]">
              {educationRows.map((row) => (
                <div
                  key={row.degree}
                  className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-2 sm:gap-6 py-7"
                >
                  <div className="text-[13px] text-muted leading-relaxed">
                    {row.period}
                  </div>
                  <div className="text-[15px] lowercase leading-relaxed">
                    {row.degree}
                  </div>
                </div>
              ))}
            </div>
          </FadeSection>

          {/* Contact */}
          <FadeSection
            id="contact"
            ariaLabelledBy="contact-heading"
            disableMotion={disableMotion}
            className="space-y-6"
          >
            <TiledHeading id="contact-heading" title="contact" />

            <p className="text-sm leading-relaxed">
              open to software, backend and AI engineering roles. say hi.
            </p>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-xs sm:text-sm">
              <a
                href="mailto:hubballianiket@gmail.com"
                className="portfolio-link"
              >
                email
              </a>
              <span aria-hidden="true" className="text-muted opacity-60">
                ·
              </span>
              <a
                href="https://github.com/Aniketklsvpp"
                target="_blank"
                rel="noopener noreferrer"
                className="portfolio-link"
              >
                github
              </a>
              <span aria-hidden="true" className="text-muted opacity-60">
                ·
              </span>
              {hasLinkedinUrl ? (
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-link"
                >
                  linkedin
                </a>
              ) : (
                <span
                  title={`Replace with LinkedIn URL: ${PROFILE.linkedinUrl}`}
                  className="text-muted"
                >
                  linkedin ({PROFILE.linkedinUrl})
                </span>
              )}
              <span aria-hidden="true" className="text-muted opacity-60">
                ·
              </span>
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="portfolio-link"
              >
                resume
              </a>
            </div>
          </FadeSection>
        </main>

        {/* Footer */}
        <footer className="mt-24 sm:mt-28 text-center text-xs text-muted">
          © 2026 Aniket Hubballi · background animation by{" "}
          <a
            href="https://github.com/stackedlol/ascii-sharks"
            target="_blank"
            rel="noopener noreferrer"
            className="portfolio-link underline decoration-current/40 hover:decoration-current"
          >
            stackedlol
          </a>
        </footer>
      </div>

      <FloatingNav disableSmoothScroll={disableMotion} />
    </>
  );
}
