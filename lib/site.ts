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
  // TODO: get the sales inbox from the client. Leave empty to hide email links.
  email: "",
  yearsInBusiness: "30+",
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
    pitch: "Phone-first layout that works like an app.",
    description:
      "Compact header, a tile grid of categories, swipeable product rows, filter chips, and a bottom tab bar with Cart and Call buttons on phones. Best for managers ordering from the floor.",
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
