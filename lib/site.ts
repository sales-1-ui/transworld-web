// Business details shown across the site. Taken from the current public site.
export const site = {
  name: "Transworld Imports",
  tagline: "Imports / Hospitality",
  phone: "604-272-3432",
  phoneHref: "tel:+16042723432",
  fax: "604-272-3265",
  address: {
    street: "22071 Fraserwood Way",
    city: "Richmond",
    region: "BC",
    postal: "V6W 1J5",
    country: "Canada",
  },
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=22071+Fraserwood+Way+Richmond+BC+V6W+1J5",
  // The general inbox published on the current site (Terms and FAQ pages).
  // Change to a sales@ or orders@ address if one is set up. Empty hides email links.
  email: "web@transworldimports.com",
  yearsInBusiness: "40+",
  serves: [
    "Hotels",
    "Motels",
    "Resorts",
    "Vacation rentals",
    "Foodservice",
    "Healthcare",
  ],
  // From the brand banner on the current homepage.
  brands: [
    "Hamilton Beach",
    "Proctor Silex",
    "Conair",
    "Sunbeam",
    "Cuisinart",
    "Libbey",
    "Rubbermaid Commercial",
    "Andis",
    "Marietta",
    "Jerdon",
    "Danby",
    "Samsung",
    "Sony",
    "Umbra",
    "Windsor",
    "Taymor",
    "Lancaster Colony",
    "Forbes Industries",
  ],
  // Hotel groups shown in the "Our partners" strip under the App home slider.
  // Confirm each is a current customer and that its logo may be used before
  // launch. Logos live in public/img/partners. An empty list hides the strip.
  partnersTitle: "Our partners",
  partners: [
    { name: "Pan Pacific Hotels Group", logo: "/img/partners/pan-pacific.webp" },
    { name: "Holiday Inn", logo: "/img/partners/holiday-inn.webp" },
    { name: "Best Western Hotels & Resorts", logo: "/img/partners/best-western.webp" },
    { name: "Hilton Hotels & Resorts", logo: "/img/partners/hilton.webp" },
    { name: "Marriott", logo: "/img/partners/marriott.webp" },
    { name: "Sandman Hotel Group", logo: "/img/partners/sandman.webp" },
  ],
};

export const variants = [
  {
    id: "classic",
    name: "Classic",
    pitch: "Familiar online-store layout. Everything one click away.",
    description:
      "Logo, big search, cart and a call button across the top, a category bar with a drop-down of every category, and a sidebar on category pages. Best for repeat buyers who know what they want.",
  },
  {
    id: "showcase",
    name: "Showcase",
    pitch: "Modern, photo-led layout with rounded, app-style details.",
    description:
      "Slim frosted header with a pill search and category pills, a full-width photo slider, a bento grid of big category tiles and pill buttons. Best for winning new properties and showing range.",
  },
  {
    id: "app",
    name: "App",
    pitch: "Clean trade-supplier layout with a category sidebar. Works like an app on phones.",
    description:
      "Phone, email, About Us and Contact Us across the top, a big search with suggestions as you type, an All Categories menu, a category sidebar you expand with a click, flat product rows, Shop by industry, Room-in-a-Box packages and Clearance, and a bottom tab bar with Cart and Call on phones.",
  },
] as const;

export type VariantId = (typeof variants)[number]["id"];

export function isVariant(v: string): v is VariantId {
  return variants.some((x) => x.id === v);
}

/**
 * The site can live in a sub-folder (GitHub Pages serves it at /transworld-web).
 * Links made with next/link get that prefix automatically; plain <img src> and
 * fetch() paths don't, so wrap them in asset().
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string) {
  return path.startsWith("/") ? BASE_PATH + path : path;
}
