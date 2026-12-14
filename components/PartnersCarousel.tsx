// The "Our partners" logos, moving slowly from right to left in an endless loop.
//
// - It stops while the mouse is over it. There is no Pause button, by request:
//   the logos just keep flowing.
// - People who turn off motion in their phone or computer settings see the
//   logos standing still, in rows, as before.
// - The list is repeated so the loop has no gap, even on very wide screens.
//   Screen readers hear each name once; the repeats are hidden from them.
type Logo = { name: string; src: string };

/** Each half of the moving row holds at least this many logos, so it is always wider than the screen. */
const MIN_PER_HALF = 12;
/** Seconds for one logo to move its own width: about 20-30 pixels a second, i.e. slowly. */
const SECONDS_PER_LOGO = 7;

export function PartnersCarousel({ logos }: { logos: Logo[] }) {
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

      {/* The edges fade out, so logos slide in and out softly. */}
      <div className="group mt-3 overflow-hidden motion-reduce:hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <ul
          className="flex w-max animate-partners group-hover:[animation-play-state:paused]"
          style={{ animationDuration: `${half.length * SECONDS_PER_LOGO}s` }}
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
    </>
  );
}
