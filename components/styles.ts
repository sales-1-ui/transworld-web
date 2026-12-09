// Shared class names for buttons and text, used by every layout and by the
// client-side cart. Kept apart from ui.tsx so client components can use them
// without importing the whole UI kit.
export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-brand-red px-5 py-3 font-semibold text-white transition hover:bg-brand-red-dark",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold text-navy-900 transition hover:border-navy-700",
  onDark:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-5 py-3 font-semibold text-white transition hover:bg-white/10",
};

export const text = {
  eyebrow: "text-sm font-semibold uppercase tracking-wider text-brand-red",
  h1: "text-4xl font-extrabold tracking-tight text-navy-900 sm:text-5xl",
  h2: "text-2xl font-bold tracking-tight text-navy-900",
  muted: "text-slate-600",
  sku: "font-mono text-xs text-slate-500",
};
