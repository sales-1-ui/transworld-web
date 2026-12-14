"use client";

// The "Our partners" logos, moving slowly from right to left in an endless loop.
//
// - It stops while the mouse is over it, and the Pause button stops it for
//   anyone (moving content must be stoppable: WCAG 2.2.2).
// - People who turn off motion in their phone or computer settings see the
//   logos standing still, in rows, as before.
// - The list is repeated so the loop has no gap, even on very wide screens.
//   Screen readers hear each name once; the repeats are hidden from them.
import { useState } from "react";

type Logo = { name: string; src: string };

/** Each half of the moving row holds at least this many logos, so it is always wider than the screen. */
const MIN_PER_HALF = 12;
/** Seconds for one logo to move its own width: about 20-30 pixels a second, i.e. slowly. */
const SECONDS_PER_LOGO = 7;

export function PartnersCarousel({ logos }: { logos: Logo[] }) {
  const [paused, setPaused] = useState(false);
  const half = Array.from({ length: Math.max(1, Math.ceil(MIN_PER_HALF / logos.length)) }, () => logos).flat();

  return (
    <>
      {/* Standing still, for people who turn off motion. */}
      <ul className="mt-3 hidden grid-cols-3 items-center gap-x-4 gap-y-5 motion-reduce:grid xl:grid-cols-6">
        {logos.map((p) => (
          <li key={p.name} className="flex h-14 items-center justify-center sm:h-16 lg:h-[72px]">
            <img src={p.src} alt={p.name} title={p.name} loading="lazy" className="max-h-full max-w-[min(100%,200px)] object-contain" />
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-center gap-1 motion-reduce:hidden">
        {/* The edges fade out, so logos slide in and out softly. */}
        <div className="group min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <ul
            className="flex w-max animate-partners group-hover:[animation-play-state:paused]"
            style={{ animationDuration: `${half.length * SECONDS_PER_LOGO}s`, animationPlayState: paused ? "paused" : undefined }}
          >
            {[...half, ...half].map((p, i) => {
              const repeat = i >= logos.length;
              return (
                <li
                  key={i}
                  aria-hidden={repeat || undefined}
                  className="flex h-14 w-36 shrink-0 items-center justify-center px-5 sm:h-16 sm:w-44 lg:h-[72px] lg:w-52"
                >
                  <img src={p.src} alt={repeat ? "" : p.name} title={p.name} loading="lazy" className="max-h-full max-w-full object-contain" />
                </li>
              );
            })}
          </ul>
        </div>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play the moving partner logos" : "Pause the moving partner logos"}
          title={paused ? "Play" : "Pause"}
          className="grid size-9 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-navy-700"
        >
          {paused ? (
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-4">
              <path d="M6.3 3.2A1 1 0 0 0 5 4.1v11.8a1 1 0 0 0 1.5.9l9.3-5.9a1 1 0 0 0 0-1.8L6.3 3.2Z" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-4">
              <path d="M5.75 3a.75.75 0 0 0-.75.75v12.5c0 .41.34.75.75.75h1.5c.41 0 .75-.34.75-.75V3.75A.75.75 0 0 0 7.25 3h-1.5ZM12.75 3a.75.75 0 0 0-.75.75v12.5c0 .41.34.75.75.75h1.5c.41 0 .75-.34.75-.75V3.75a.75.75 0 0 0-.75-.75h-1.5Z" />
            </svg>
          )}
        </button>
      </div>
    </>
  );
}
