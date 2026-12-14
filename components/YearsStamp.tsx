// The "40+ years in business · Canadian owned" stamp on the home page's top
// section, drawn as a vector so it stays sharp at any size (redrawn from the
// stamp image supplied in December 2026). The years come from
// site.yearsInBusiness. "Canadian owned" needs Transworld's OK (README "Known gaps").
import { site } from "@/lib/site";

/** A scalloped seal edge: 40 small outward bumps around a circle. */
const SEAL = (() => {
  const n = 40;
  const r = 94;
  const pt = (k: number) => {
    const a = (k / n) * 2 * Math.PI;
    return `${(100 + r * Math.sin(a)).toFixed(2)} ${(100 - r * Math.cos(a)).toFixed(2)}`;
  };
  let d = `M${pt(0)}`;
  for (let k = 1; k <= n; k++) d += `A8 8 0 0 1 ${pt(k)}`;
  return `${d}Z`;
})();

/** The maple leaf from the flag of Canada (public domain). */
const LEAF =
  "m-90 2030 45-863a95 95 0 0 0-111-98l-859 151 116-320a65 65 0 0 0-20-73l-941-762 212-99a65 65 0 0 0 34-79l-186-572 542 115a65 65 0 0 0 73-38l105-247 423 454a65 65 0 0 0 111-57l-204-1052 327 189a65 65 0 0 0 91-27l332-652 332 652a65 65 0 0 0 91 27l327-189-204 1052a65 65 0 0 0 111 57l423-454 105 247a65 65 0 0 0 73 38l542-115-186 572a65 65 0 0 0 34 79l212 99-941 762a65 65 0 0 0-20 73l116 320-859-151a95 95 0 0 0-111 98l45 863z";

export function YearsStamp({ className = "" }: { className?: string }) {
  const years = site.yearsInBusiness;
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={`${years} years in business. Canadian owned.`}
      className={`pointer-events-none select-none font-sans drop-shadow-[0_10px_18px_rgba(5,13,43,0.45)] ${className}`}
    >
      <defs>
        {/* The top words run over the top; the bottom words run under the bottom, upright. */}
        <path id="years-stamp-top" d="M33 100A67 67 0 0 1 167 100" />
        <path id="years-stamp-bottom" d="M21 100A79 79 0 0 0 179 100" />
      </defs>
      <path d={SEAL} fill="#d0202f" />
      <circle cx="100" cy="100" r="85" fill="none" stroke="#fff" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="80.5" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1" />
      <g fill="#fff" aria-hidden="true">
        <text fontSize="14.5" fontWeight="800" letterSpacing="1.6">
          <textPath href="#years-stamp-top" startOffset="50%" textAnchor="middle">
            YEARS IN BUSINESS
          </textPath>
        </text>
        <text x="100" y="117" fontSize="58" fontWeight="800" letterSpacing="-1" textAnchor="middle">
          {years}
        </text>
        <path d={LEAF} transform="translate(100 140) scale(0.0062)" />
        <text fontSize="14.5" fontWeight="800" letterSpacing="1.6">
          <textPath href="#years-stamp-bottom" startOffset="50%" textAnchor="middle">
            CANADIAN OWNED
          </textPath>
        </text>
      </g>
    </svg>
  );
}
