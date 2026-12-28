"use client";

import FadeSection from "@/components/FadeSection";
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
          className="inline-flex items-center justify-center w-[30px] h-[30px] sm:w-[38px] sm:h-[38px] rounded-[3px] font-bold text-[15px] sm:text-[20px] leading-none lowercase bg-[var(--tile-bg)] text-[var(--tile-text)] [text-shadow:none]"
        >
          {char}
        </span>
      ))}
    </h2>
  );
}

function LabelBadge({ children }: { children: string }) {
  return (
    <span
      className="text-[14px] sm:text-[15px] border rounded px-2 py-0.5 leading-snug"
      style={{
        color: "var(--badge-text)",
        borderColor: "var(--badge-border)",
      }}
    >
      {children}
    </span>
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
  const { theme, paused, mounted, toggleTheme, togglePaused } = usePortfolio();

  const disableMotion = paused;
  const hasTarsUrl = isValidHttpUrl(PROFILE.tarsRepoUrl);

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
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-3 focus:py-2 focus:text-sm focus:rounded focus:bg-[var(--bg)] focus:text-[var(--text)] focus:border focus:border-[var(--border)]"
      >
        Skip to content
      </a>

      {/* Very soft radial backdrop behind content column in dark mode */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none select-none"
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
              className="inline-flex items-center justify-center p-1 hover:text-[var(--text)] transition-colors"
            >
              <LinkedInIcon />
            </a>

            <a
              href="https://github.com/Aniketklsvpp"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              title="GitHub"
              className="inline-flex items-center justify-center p-1 hover:text-[var(--text)] transition-colors"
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
            <h1 className="font-signature text-[72px] sm:text-[120px] leading-[0.95] font-normal text-[var(--text)] tracking-normal select-none">
              Aniket
            </h1>

            <p className="text-[15px] sm:text-[18px] leading-[1.6] text-muted">
              you can call me &quot;ani&quot;
            </p>

            <p className="text-[22px] sm:text-[30px] leading-[1.45] font-normal tracking-tight pt-2">
              building apps and websites with AI — and learning how it all
              works underneath.
            </p>

            <p className="text-[15px] sm:text-[18px] leading-[1.6] text-muted pt-1">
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

            <ul className="space-y-9 list-none p-0 m-0">
              {/* Project 1: TARS */}
              <li className="space-y-2.5">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  {hasTarsUrl ? (
                    <a
                      href={PROFILE.tarsRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portfolio-link font-bold text-[20px] sm:text-[22px]"
                    >
                      TARS
                    </a>
                  ) : (
                    <span className="font-bold text-[20px] sm:text-[22px]">
                      TARS
                    </span>
                  )}
                  <span className="text-[14px] sm:text-[15px] text-muted">
                    — ai security / mcp
                  </span>
                  <LabelBadge>team project</LabelBadge>
                </div>

                <p className="text-[16px] sm:text-[18px] leading-[1.6]">
                  Runtime security gateway that checks AI agent tool calls and
                  blocks unsafe actions like prompt injection and path
                  traversal.
                </p>

                <p className="text-[14px] sm:text-[15px] text-muted leading-[1.6]">
                  Tech: mcp, sqlite, sse, machine learning
                </p>

                {hasTarsUrl && (
                  <p className="text-[14px] sm:text-[15px] leading-[1.6]">
                    <a
                      href={PROFILE.tarsRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portfolio-accent-link"
                    >
                      code ↗
                    </a>
                  </p>
                )}
              </li>

              {/* Project 2: Vega-Miti */}
              <li className="space-y-2.5">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <a
                    href="https://vega-miti.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portfolio-link font-bold text-[20px] sm:text-[22px]"
                  >
                    Vega-Miti
                  </a>
                  <span className="text-[14px] sm:text-[15px] text-muted">
                    — ml / disaster intelligence
                  </span>
                </div>

                <p className="text-[16px] sm:text-[18px] leading-[1.6]">
                  ML-powered flood intelligence platform that forecasts river
                  discharge, classifies flood risk and replays real flood
                  events.
                </p>

                <p className="text-[14px] sm:text-[15px] text-muted leading-[1.6]">
                  Tech: python, fastapi, machine learning, rest apis
                </p>

                <p className="text-[14px] sm:text-[15px] leading-[1.6] flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <a
                    href="https://vega-miti.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portfolio-accent-link"
                  >
                    live ↗
                  </a>
                  <span aria-hidden="true" className="text-muted opacity-50">
                    |
                  </span>
                  <a
                    href="https://github.com/Aniketklsvpp/Vega_miti"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portfolio-accent-link"
                  >
                    code ↗
                  </a>
                </p>
              </li>

              {/* Project 3: CLUTCH */}
              <li id="project-clutch" className="scroll-mt-12 space-y-2.5">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <a
                    href="https://github.com/mominabrarm/CLUTCH"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portfolio-link font-bold text-[20px] sm:text-[22px]"
                  >
                    CLUTCH
                  </a>
                  <span className="text-[14px] sm:text-[15px] text-muted">
                    — full-stack / management system
                  </span>
                  <LabelBadge>team project</LabelBadge>
                  <LabelBadge>odoo hackathon finalist</LabelBadge>
                </div>

                <p className="text-[16px] sm:text-[18px] leading-[1.6]">
                  Driving school management platform with booking that can never
                  double-book an instructor, car or learner, plus progress
                  tracking, licence deadline checks, fleet management and GST
                  invoicing.
                </p>

                <p className="text-[14px] sm:text-[15px] leading-[1.6]">
                  <span className="text-muted">My role:</span> built the
                  overall UI.
                </p>

                <p className="text-[14px] sm:text-[15px] text-muted leading-[1.6]">
                  Tech: next.js, typescript, postgresql, prisma, zod, sse,
                  docker
                </p>

                <p className="text-[14px] sm:text-[15px] leading-[1.6]">
                  <a
                    href="https://github.com/mominabrarm/CLUTCH"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portfolio-accent-link"
                  >
                    code ↗
                  </a>
                </p>
              </li>

              {/* More on GitHub */}
              <li>
                <a
                  href="https://github.com/Aniketklsvpp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-accent-link text-[14px] sm:text-[15px] transition-colors"
                >
                  more on github →
                </a>
              </li>
            </ul>
          </FadeSection>

          {/* Recognition */}
          <FadeSection
            id="recognition"
            ariaLabelledBy="recognition-heading"
            disableMotion={disableMotion}
            className="space-y-4"
          >
            <TiledHeading id="recognition-heading" title="recognition" />

            <div className="divide-y divide-[var(--divider)]">
              <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6 py-7">
                <div className="text-[14px] sm:text-[16px] text-muted leading-[1.6]">
                  2026
                </div>
                <div className="text-[16px] sm:text-[18px] leading-[1.6]">
                  <strong className="font-semibold text-[var(--link)]">
                    odoo x make-a-ton 9.0 — finalist
                  </strong>{" "}
                  · built{" "}
                  <a
                    href="#project-clutch"
                    onClick={(e) => {
                      e.preventDefault();
                      document
                        .getElementById("project-clutch")
                        ?.scrollIntoView({
                          behavior: disableMotion ? "auto" : "smooth",
                          block: "start",
                        });
                    }}
                    className="portfolio-accent-link underline decoration-current/40 hover:decoration-current"
                  >
                    CLUTCH
                  </a>
                  , a driving school management system, with my team (I built
                  the overall UI).
                </div>
              </div>
            </div>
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
                  className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6 py-7"
                >
                  <div className="text-[14px] sm:text-[16px] text-muted lowercase leading-[1.6]">
                    {group.label}
                  </div>
                  <div className="text-[16px] sm:text-[18px] lowercase leading-[1.6]">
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
                  className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-2 sm:gap-6 py-7"
                >
                  <div className="text-[14px] sm:text-[16px] text-muted leading-[1.6]">
                    {row.period}
                  </div>
                  <div className="text-[16px] sm:text-[18px] lowercase leading-[1.6]">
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

            <p className="text-[16px] sm:text-[18px] leading-[1.6]">
              open to QA testing internships and web development roles. say hi.
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[16px] sm:text-[18px] leading-[1.6]">
              <a
                href="mailto:hubballianiket@gmail.com"
                className="portfolio-accent-link"
              >
                email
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
          </FadeSection>
        </main>

        {/* Footer */}
        <footer className="mt-24 sm:mt-28 text-center text-[13px] sm:text-[14px] leading-[1.6] text-muted">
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
