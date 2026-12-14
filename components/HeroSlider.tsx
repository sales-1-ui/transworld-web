"use client";

// Home-page hero: a few slides of Transworld's own photos, each with a short,
// clear message. Full width, in the same design as the industry pages' top
// section: the words on navy on the left, the photo on the right (on phones,
// the photo on top). Changes every 7 seconds; stops while the pointer or
// keyboard focus is on it, and never moves for people who ask their device
// for reduced motion.
import { useEffect, useState } from "react";
import Link from "next/link";
import { asset } from "@/lib/site";
import { wrap } from "@/components/variants/app-views";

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

export function HeroSlider({ slides }: { slides: Slide[] }) {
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
      className="relative isolate grid overflow-hidden bg-gradient-to-br from-navy-950 to-navy-800 text-white"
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
            <div className="h-56 overflow-hidden sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[46%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset(s.image)}
                alt={s.alt}
                loading={n === 0 ? "eager" : "lazy"}
                fetchPriority={n === 0 ? "high" : "auto"}
                className={`size-full object-cover transition-transform duration-[7000ms] ease-out ${on ? "scale-105" : "scale-100"}`}
                style={{ objectPosition: s.focus ?? "50% 50%" }}
              />
            </div>
            <div className={`${wrap} relative`}>
              {/* Room at the bottom for the slide buttons. */}
              <div className="flex flex-col justify-center pb-16 pt-8 sm:pt-10 lg:min-h-[520px] lg:w-[54%] lg:pr-12 lg:pt-12">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">{s.eyebrow}</p>
                <h2 className="mt-2 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.08]">{s.title}</h2>
                <p className="mt-4 max-w-2xl text-white/85 sm:text-lg">{s.text}</p>
                {s.points && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {s.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="size-4 shrink-0 text-sky-300" aria-hidden>
                          <path d="m5 12 5 5L20 7" />
                        </svg>
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-7 flex flex-wrap gap-3">
                  <Go href={s.cta.href} className="rounded-lg bg-brand-red px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-red-dark">
                    {s.cta.label}
                  </Go>
                  {s.cta2 && (
                    <Go href={s.cta2.href} className="rounded-lg border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">
                      {s.cta2.label}
                    </Go>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {slides.length > 1 && (
        <div className={`${wrap} absolute inset-x-0 bottom-4 z-10`}>
          <div className="flex items-center gap-3 lg:w-[54%]">
            <button type="button" onClick={() => go(i - 1)} className="-ml-1.5 rounded-full p-1.5 text-white/80 hover:bg-white/15 hover:text-white" aria-label="Previous slide">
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
        </div>
      )}
    </section>
  );
}
