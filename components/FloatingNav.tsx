"use client";

import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { id: "projects", label: "projects" },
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

        // If scrolled near bottom of page, highlight contact
        if (
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 40
        ) {
          setActiveId("contact");
          return;
        }

        // Pick the topmost/most visible intersecting section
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
        className="flex items-center gap-1 sm:gap-2.5 px-3.5 sm:px-6 py-2.5 rounded-full border shadow-[0_6px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_6px_24px_rgba(0,0,0,0.45)] backdrop-blur-md overflow-x-auto no-scrollbar whitespace-nowrap text-[12px] sm:text-[16px]"
        style={{
          backgroundColor: "var(--nav-bg)",
          borderColor: "var(--border)",
        }}
      >
        {NAV_ITEMS.map((item, idx) => {
          const isActive = activeId === item.id;
          return (
            <span key={item.id} className="inline-flex items-center gap-1 sm:gap-2.5">
              {idx > 0 && (
                <span aria-hidden="true" className="text-muted opacity-60">
                  ·
                </span>
              )}
              <a
                href={`#${item.id}`}
                onClick={(e) => handleClick(e, item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`portfolio-link px-1 sm:px-1.5 py-0.5 rounded transition-opacity ${
                  isActive
                    ? "font-semibold opacity-100 underline underline-offset-4"
                    : "text-muted opacity-85 hover:opacity-100"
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
