"use client";

// Home-page hero: a few photo slides of Transworld's own building and stock,
// each with a short, clear message. Changes every 7 seconds; stops while the
// pointer or keyboard focus is on it, and never moves for people who ask
// their device for reduced motion.
import { useEffect, useState } from "react";
import Link from "next/link";
import { asset } from "@/lib/site";

export type Slide = {
  image: string;
  alt: string;
  /** CSS object-position for the photo, e.g. "50% 60%". */
  focus?: string;
  eyebrow: string;
  title: string;
  text: string;
  points?: string[];
  cta: { label: string; href: string };
  cta2?: { label: string; href: string };
};

const looks = {
  // Classic: contained, squarer corners, moderate type.
  classic: {
    frame: "min-h-[340px] rounded-xl sm:min-h-[360px]",
    pad: "px-6 sm:px-10",
    title: "text-[1.7rem] sm:text-4xl",
    textSize: "text-sm sm:text-base",
    btn1: "rounded-lg",
    btn2: "rounded-lg",
    chip: "rounded-md bg-white/10",
  },
  // Showcase: full width, big type, pills.
  showcase: {
    frame: "min-h-[360px] rounded-3xl sm:min-h-[420px]",
    pad: "px-6 sm:px-12 lg:px-16",
    title: "text-[1.9rem] sm:text-5xl",
    textSize: "text-base sm:text-lg",
    btn1: "rounded-full",
    btn2: "rounded-full",
    chip: "rounded-full bg-white/15 backdrop-blur",
  },
  // App: short and tight.
  app: {
    frame: "min-h-[300px] rounded-2xl sm:min-h-[320px]",
    pad: "px-5 sm:px-8",
    title: "text-[1.6rem] sm:text-4xl",
    textSize: "text-sm sm:text-base",
    btn1: "rounded-lg",
    btn2: "rounded-lg",
    chip: "rounded-full bg-white/10",
  },
};

/** next/link for pages on this site, a plain link for tel: and the like. */
function Go({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  return href.startsWith("/") ? (
    <Link href={href} className={className}>{children}</Link>
  ) : (
    <a href={href} className={className}>{children}</a>
  );
}

function Arrow({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="size-5" aria-hidden>
      <path d={dir === "prev" ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} />
    </svg>
  );
}

export function HeroSlider({ slides, look }: { slides: Slide[]; look: keyof typeof looks }) {
  const L = looks[look];
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (n: number) => setI((n + slides.length) % slides.length);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), 7000);
    return () => clearTimeout(t);
  }, [i, paused, slides.length]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Transworld highlights"
      className={`relative isolate grid overflow-hidden bg-navy-950 ${L.frame}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {slides.map((s, n) => {
        const on = n === i;
        return (
          <div
            key={s.image}
            role="group"
            aria-roledescription="slide"
            aria-label={`${n + 1} of ${slides.length}: ${s.eyebrow}`}
            aria-hidden={!on}
            inert={!on}
            className={`relative col-start-1 row-start-1 overflow-hidden transition-opacity duration-700 ${on ? "z-[1] opacity-100" : "opacity-0"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset(s.image)}
              alt={s.alt}
              loading={n === 0 ? "eager" : "lazy"}
              fetchPriority={n === 0 ? "high" : "auto"}
              className={`absolute inset-0 size-full object-cover transition-transform duration-[7000ms] ease-out ${on ? "scale-105" : "scale-100"}`}
              style={{ objectPosition: s.focus ?? "50% 50%" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/55 to-navy-950/10 sm:bg-gradient-to-r sm:from-navy-950/90 sm:via-navy-950/60 sm:to-transparent" />
            <div className={`relative flex h-full max-w-4xl flex-col justify-end pb-14 pt-8 text-white sm:justify-center sm:pt-10 ${L.pad}`}>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">{s.eyebrow}</p>
              <h2 className={`mt-2 font-extrabold leading-[1.08] tracking-tight ${L.title}`}>{s.title}</h2>
              <p className={`mt-3 max-w-xl text-slate-200 ${L.textSize}`}>{s.text}</p>
              {s.points && (
                <ul className="mt-4 hidden flex-wrap gap-2 text-sm font-semibold sm:flex">
                  {s.points.map((pt) => (
                    <li key={pt} className={`flex items-center gap-1.5 px-3 py-1 ${L.chip}`}>
                      <span className="text-sky-300" aria-hidden>✓</span> {pt}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Go href={s.cta.href} className={`inline-flex items-center bg-brand-red px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-red-dark sm:text-base ${L.btn1}`}>
                  {s.cta.label}
                </Go>
                {s.cta2 && (
                  <Go href={s.cta2.href} className={`inline-flex items-center border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:text-base ${L.btn2}`}>
                    {s.cta2.label}
                  </Go>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-center gap-3">
          <button type="button" onClick={() => go(i - 1)} className="rounded-full p-1.5 text-white/80 hover:bg-white/15 hover:text-white" aria-label="Previous slide">
            <Arrow dir="prev" />
          </button>
          {slides.map((s, n) => (
            <button
              key={s.image}
              type="button"
              onClick={() => go(n)}
              aria-label={`Show slide ${n + 1}: ${s.eyebrow}`}
              aria-current={n === i}
              className={`h-2 rounded-full transition-all ${n === i ? "w-7 bg-white" : "w-2 bg-white/50 hover:bg-white/80"}`}
            />
          ))}
          <button type="button" onClick={() => go(i + 1)} className="rounded-full p-1.5 text-white/80 hover:bg-white/15 hover:text-white" aria-label="Next slide">
            <Arrow dir="next" />
          </button>
        </div>
      )}
    </section>
  );
}
