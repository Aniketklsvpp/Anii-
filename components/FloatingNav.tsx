"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const NAV_ITEMS = [
  { id: "projects", label: "projects" },
  { id: "experience", label: "experience" },
  { id: "recognition", label: "recognition" },
  { id: "skills", label: "skills" },
  { id: "education", label: "education" },
  { id: "contact", label: "contact" },
] as const;

type SectionId = (typeof NAV_ITEMS)[number]["id"];

export default function FloatingNav({
  disableSmoothScroll,
}: {
  disableSmoothScroll: boolean;
}) {
  const [activeId, setActiveId] = useState<SectionId>("projects");
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
    ready: boolean;
  }>({ left: 0, width: 0, ready: false });

  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const updateIndicator = useCallback((id: SectionId) => {
    const el = itemRefs.current[id];
    const track = trackRef.current;
    if (!el || !track) return;
    setIndicator({
      left: el.offsetLeft,
      width: el.offsetWidth,
      ready: true,
    });
  }, []);

  useEffect(() => {
    updateIndicator(activeId);
  }, [activeId, updateIndicator]);

  useEffect(() => {
    const onResize = () => updateIndicator(activeId);
    window.addEventListener("resize", onResize, { passive: true });
    // Re-measure after fonts finish loading
    document.fonts?.ready.then(() => updateIndicator(activeId));
    return () => window.removeEventListener("resize", onResize);
  }, [activeId, updateIndicator]);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const visibleMap = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleMap.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleMap.delete(entry.target.id);
          }
        }

        if (
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 40
        ) {
          setActiveId("contact");
          return;
        }

        for (const item of NAV_ITEMS) {
          if (visibleMap.has(item.id)) {
            setActiveId(item.id);
            break;
          }
        }
      },
      {
        rootMargin: "-20% 0px -45% 0px",
        threshold: [0.05, 0.25, 0.5],
      }
    );

    for (const section of sections) {
      observer.observe(section);
    }

    return () => observer.disconnect();
  }, []);

  const handleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: SectionId
  ) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    setActiveId(id);
    target.scrollIntoView({
      behavior: disableSmoothScroll ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <nav
      aria-label="Section navigation"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-2rem)]"
    >
      <div
        ref={trackRef}
        className="relative flex items-center gap-1 sm:gap-2.5 px-3.5 sm:px-6 py-2.5 rounded-full border shadow-[0_6px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_6px_24px_rgba(0,0,0,0.45)] backdrop-blur-md overflow-x-auto no-scrollbar whitespace-nowrap text-[12px] sm:text-[16px] transition-[background-color,border-color] duration-300"
        style={{
          backgroundColor: "var(--nav-bg)",
          borderColor: "var(--border)",
        }}
      >
        {/* Sliding active-section highlight */}
        <span
          aria-hidden="true"
          style={{
            width: `${indicator.width}px`,
            transform: `translateX(${indicator.left}px)`,
            opacity: indicator.ready ? 1 : 0,
          }}
          className={`pointer-events-none absolute left-0 top-1.5 bottom-1.5 rounded-full bg-[#111111]/8 dark:bg-[#ffffff]/12 ${
            disableSmoothScroll
              ? ""
              : "transition-[transform,width,opacity] duration-300 ease-out"
          }`}
        />

        {NAV_ITEMS.map((item, idx) => {
          const isActive = activeId === item.id;
          return (
            <span
              key={item.id}
              className="relative z-[1] inline-flex items-center gap-1 sm:gap-2.5"
            >
              {idx > 0 && (
                <span aria-hidden="true" className="text-muted opacity-60">
                  ·
                </span>
              )}
              <a
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                href={`#${item.id}`}
                onClick={(e) => handleClick(e, item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`px-2 sm:px-2.5 py-0.5 rounded-full no-underline transition-colors duration-200 ${
                  isActive
                    ? "font-semibold text-[var(--text)]"
                    : "text-muted opacity-85 hover:opacity-100 hover:text-[var(--text)]"
                }`}
              >
                {item.label}
              </a>
            </span>
          );
        })}
      </div>
    </nav>
  );
}
