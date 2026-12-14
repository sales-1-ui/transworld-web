// What the home-page slides say. The first slide's hotel-room photo was
// supplied for the new site (December 2026); confirm Transworld owns it or has
// a licence before launch (README "Known gaps"). The warehouse and head office
// photos are Transworld's own, from the slideshow on the current site. The
// headline comes from the client's improvement plan.
import { old, oldPages, shopHref, site } from "@/lib/site";
import type { Slide } from "@/components/HeroSlider";

export function heroSlides(): Slide[] {
  // "Thousands of products": the wording is a setting in lib/site.ts until
  // Transworld confirms the real size of the range.
  const range = site.productRange;
  // The buttons open All Categories on this site, and the current site's own
  // Easy Quote form (a quote request goes to the sales team) and About Us.
  const browse = { label: "Browse Products", href: shopHref("") };
  const quote = { label: "Request a Quote", href: old(oldPages.easyQuote) };
  return [
    {
      image: "/home-assets/img/hotel-room.jpg",
      alt: "A hotel guest room with a made-up king bed, white pillows and an upholstered bench",
      focus: "35% 55%",
      eyebrow: `Serving the hospitality industry for over ${site.yearsInBusiness.replace("+", "")} years`,
      title: "Your Trusted Wholesale Hospitality Supplier",
      text: "Premium linens, guest amenities, housekeeping supplies and complete property solutions.",
      points: ["Richmond, BC warehouse", `${range} products`, `${site.yearsInBusiness} years`],
      cta: browse,
      cta2: quote,
    },
    {
      image: "/home-assets/img/distribution-centre.jpg",
      alt: "Loading docks at the Transworld distribution centre in Richmond, BC",
      focus: "60% 70%",
      eyebrow: "Our distribution centre · Richmond, BC",
      title: "Everything your property needs, from one supplier.",
      text: `${range} hospitality products from our own Richmond, BC warehouse: linens, amenities, appliances, housekeeping and foodservice supplies.`,
      points: [`${site.yearsInBusiness} years in hospitality`, "Trade pricing & volume quotes", "One order for every room"],
      cta: { ...browse, label: "Shop products" },
      cta2: { ...quote, label: "Request a quote" },
    },
    {
      image: "/home-assets/img/building.jpg",
      alt: "Transworld head office at 22071 Fraserwood Way, Richmond, BC",
      focus: "50% 70%",
      eyebrow: "Head office · 22071 Fraserwood Way",
      title: `${site.yearsInBusiness} years of keeping properties stocked.`,
      text: "Western Canada's one-stop shop for hotels, motels, resorts, vacation rentals and foodservice. Call our sales team for pricing and stock.",
      cta: { label: "About Transworld", href: old(oldPages.about) },
      cta2: { label: `Call ${site.phone}`, href: site.phoneHref },
    },
  ];
}
