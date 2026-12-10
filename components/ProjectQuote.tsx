"use client";

// The project quote form on the industry pages: asks for what sales needs to
// size a whole-property order: rooms, budget, opening date. Like the cart's form it opens the visitor's email app with
// the request filled in; nothing is sent to or stored by this website.
import { useState } from "react";
import { site } from "@/lib/site";
import { INDUSTRIES } from "@/lib/solutions";
import { cartLines, useCart } from "@/components/cart";
import { PhoneIcon } from "@/components/shared";
import { btn } from "@/components/styles";
import { plural } from "@/lib/format";

type Fields = {
  name: string;
  company: string;
  email: string;
  phone: string;
  city: string;
  industry: string;
  rooms: string;
  budget: string;
  opening: string;
  needs: string;
};

export function ProjectQuote({
  industry = "",
  title = "Get a project quote",
  intro = "Tell us about the property and we'll put everything on one quote, tailored to your specs and budget.",
}: {
  industry?: string;
  title?: string;
  intro?: string;
}) {
  const { items } = useCart();
  const [f, setF] = useState<Fields>({ name: "", company: "", email: "", phone: "", city: "", industry, rooms: "", budget: "", opening: "", needs: "" });
  const [withCart, setWithCart] = useState(true);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((x) => ({ ...x, [k]: e.target.value }));

  const lines = [
    "Project quote request from the Transworld website",
    "",
    `Name: ${f.name}`,
    `Property / company: ${f.company}`,
    `Email: ${f.email}`,
  ];
  if (f.phone.trim()) lines.push(`Phone: ${f.phone.trim()}`);
  if (f.city.trim()) lines.push(`City: ${f.city.trim()}`);
  if (f.industry) lines.push(`Industry: ${f.industry}`);
  if (f.rooms.trim()) lines.push(`Rooms / units: ${f.rooms.trim()}`);
  if (f.budget.trim()) lines.push(`Budget: ${f.budget.trim()}`);
  if (f.opening.trim()) lines.push(`Opening date: ${f.opening.trim()}`);
  if (f.needs.trim()) lines.push("", "What's needed:", f.needs.trim());
  if (withCart && items.length) lines.push("", ...cartLines(items));
  const body = lines.join("\n");
  const subject = `Project quote - ${f.industry || "website"} - ${f.company || f.name}`;

  const field = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-2 focus:outline-sky-400";
  const lbl = "block text-sm font-medium text-slate-700";

  return (
    <section id="quote" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-xl font-bold text-navy-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{intro}</p>
      {sent ? (
        <div className="mt-4 space-y-3 text-sm text-slate-700" role="status">
          <p>
            Your email app should now be open with your request filled in. <strong>Press Send there to finish.</strong>
          </p>
          <p>
            No email app? Copy the request and paste it into an email to{" "}
            <a className="font-semibold text-navy-900 underline" href={`mailto:${site.email}`}>{site.email}</a>, or call us.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(body);
                  setCopied(true);
                } catch {
                  setCopied(false);
                }
              }}
              className={`${btn.secondary} py-2 text-sm`}
            >
              {copied ? "Copied" : "Copy request"}
            </button>
            <a href={site.phoneHref} className={`${btn.secondary} py-2 text-sm`}><PhoneIcon /> {site.phone}</a>
            <button type="button" onClick={() => setSent(false)} className="px-2 text-sm font-semibold text-slate-500 hover:text-brand-red">Edit request</button>
          </div>
        </div>
      ) : (
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            window.location.href = `mailto:${encodeURIComponent(site.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            setSent(true);
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={lbl}>Your name *<input required autoComplete="name" value={f.name} onChange={set("name")} className={field} /></label>
            <label className={lbl}>Property / company *<input required autoComplete="organization" value={f.company} onChange={set("company")} className={field} /></label>
            <label className={lbl}>Email *<input required type="email" autoComplete="email" value={f.email} onChange={set("email")} className={field} /></label>
            <label className={lbl}>Phone<input type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} className={field} /></label>
            <label className={lbl}>City<input autoComplete="address-level2" value={f.city} onChange={set("city")} className={field} /></label>
            <label className={lbl}>
              Industry
              <select value={f.industry} onChange={set("industry")} className={field}>
                <option value="">Choose…</option>
                {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
              </select>
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className={lbl}>Rooms / units<input inputMode="numeric" value={f.rooms} onChange={set("rooms")} placeholder="e.g. 120" className={field} /></label>
            <label className={lbl}>Budget<input value={f.budget} onChange={set("budget")} placeholder="e.g. $40,000" className={field} /></label>
            <label className={lbl}>Opening date<input value={f.opening} onChange={set("opening")} placeholder="e.g. June 2027" className={field} /></label>
          </div>
          <label className={lbl}>
            What do you need?
            <textarea rows={3} value={f.needs} onChange={set("needs")} placeholder="Room types, colours, brands, anything you already have…" className={field} />
          </label>
          {items.length > 0 && (
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={withCart} onChange={(e) => setWithCart(e.target.checked)} className="size-4 accent-navy-900" />
              Include the {plural(items.length, "product")} in my cart
            </label>
          )}
          <button type="submit" className={`${btn.primary} w-full sm:w-auto sm:px-8`}>Request a project quote</button>
          <p className="text-xs leading-relaxed text-slate-500">
            Opens your email app with the request ready to send. Nothing you type here is stored on this website.
          </p>
        </form>
      )}
    </section>
  );
}
