"use client";

import { useEffect, useRef, useState } from "react";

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
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [disableMotion]);

  const isShown = disableMotion || visible;

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={`scroll-mt-12 ${
        disableMotion
          ? ""
          : "transition-[opacity,transform] duration-500 ease-out"
      } ${
        isShown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      } ${className}`}
    >
      {children}
    </section>
  );
}
