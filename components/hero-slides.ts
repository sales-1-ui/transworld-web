// What the home-page slides say. Photos are Transworld's own, from the
// slideshow on the current site. Classic and Showcase share one set; the App
// layout leads with the positioning from the client's improvement plan.
import { getProductCount } from "@/lib/catalog";
import { site, type VariantId } from "@/lib/site";
import { vh } from "@/components/shared";
import type { Slide } from "@/components/HeroSlider";

export function heroSlides(v: VariantId): Slide[] {
  const count = getProductCount().toLocaleString();
  const roundCount = `${(Math.floor(getProductCount() / 100) * 100).toLocaleString()}+`;
  const slides: Slide[] = [
    {
      image: "/img/distribution-centre.jpg",
      alt: "Loading docks at the Transworld distribution centre in Richmond, BC",
      focus: "60% 70%",
      eyebrow: "Our distribution centre · Richmond, BC",
      title: "Everything your property needs, from one supplier.",
      text: `${count} hospitality products from our own Richmond, BC warehouse: linens, amenities, appliances, housekeeping and foodservice supplies.`,
      points: [`${site.yearsInBusiness} years in hospitality`, "Trade pricing & volume quotes", "One order for every room"],
      cta: { label: "Shop products", href: vh(v, "/c/") },
      cta2: { label: "Request a quote", href: vh(v, "/cart/") },
    },
    {
      image: "/img/building.jpg",
      alt: "Transworld head office at 22071 Fraserwood Way, Richmond, BC",
      focus: "50% 70%",
      eyebrow: "Head office · 22071 Fraserwood Way",
      title: `${site.yearsInBusiness} years of keeping properties stocked.`,
      text: "Western Canada's one-stop shop for hotels, motels, resorts, vacation rentals and foodservice. Call our sales team for pricing and stock.",
      cta: { label: "About Transworld", href: vh(v, "/company/") },
      cta2: { label: `Call ${site.phone}`, href: site.phoneHref },
    },
    {
      image: "/img/spa-linens-large.jpg",
      alt: "White bathrobe, towels and slippers",
      focus: "50% 40%",
      eyebrow: "Room-in-a-Box",
      title: "Opening or renovating? Set up whole rooms in one order.",
      text: "Furniture, linens, amenities, appliances, electronics and housewares, tailored to your specs and your budget.",
      cta: { label: "Request a quote", href: vh(v, "/cart/") },
      cta2: { label: "Shop linens", href: vh(v, "/c/bath-and-bed-linens/") },
    },
  ];
  if (v !== "app") return slides;
  // App: the improvement plan's headline first, then the warehouse and head office.
  // Room-in-a-Box has its own banner further down the page.
  return [
    {
      image: "/img/spa-linens-large.jpg",
      alt: "White bathrobe, towels and slippers",
      focus: "50% 40%",
      eyebrow: `Serving the hospitality industry for over ${site.yearsInBusiness.replace("+", "")} years`,
      title: "Your Trusted Wholesale Hospitality Supplier",
      text: "Premium linens, guest amenities, housekeeping supplies and complete property solutions.",
      points: ["Richmond, BC warehouse", `${roundCount} products`, `${site.yearsInBusiness} years`],
      cta: { label: "Browse Products", href: vh(v, "/c/") },
      cta2: { label: "Request a Quote", href: vh(v, "/cart/") },
    },
    slides[0],
    slides[1],
  ];
}
