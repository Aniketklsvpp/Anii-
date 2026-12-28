"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

const SectionRevealContext = createContext<{
  revealed: boolean;
  disableMotion: boolean;
}>({ revealed: true, disableMotion: false });

interface FadeSectionProps {
  id: string;
  ariaLabelledBy: string;
  disableMotion: boolean;
  children: React.ReactNode;
  className?: string;
}

export default function FadeSection({
  id,
  ariaLabelledBy,
  disableMotion,
  children,
  className = "",
}: FadeSectionProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (disableMotion) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.04, rootMargin: "0px 0px -10px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [disableMotion]);

  const revealed = disableMotion || visible;

  return (
    <SectionRevealContext.Provider value={{ revealed, disableMotion }}>
      <section
        ref={ref}
        id={id}
        aria-labelledby={ariaLabelledBy}
        className={`scroll-mt-12 ${className}`}
      >
        {children}
      </section>
    </SectionRevealContext.Provider>
  );
}

export function RevealItem({
  index = 0,
  children,
  className = "",
}: {
  index?: number;
  children: React.ReactNode;
  className?: string;
}) {
  const { revealed, disableMotion } = useContext(SectionRevealContext);

  if (disableMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      style={{ transitionDelay: revealed ? `${index * 60}ms` : "0ms" }}
      className={`transition-[opacity,transform] duration-500 ease-out ${
        revealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      } ${className}`}
    >
      {children}
    </div>
  );
}
