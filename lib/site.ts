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
  // The sales inbox, as on Transworld's flyers (the current website's Terms
  // and FAQ pages show web@transworldimports.com, a general inbox). Shown in
  // the top bar and footer. Empty hides the email links.
  email: "sales-1@transworldimports.com",
  yearsInBusiness: "40+",
  // How the home page describes the range: "<productRange> products". The
  // current website lists about 5,900 products, but Transworld's own notes say
  // "tens of thousands of items". Until Transworld confirms the right number,
  // this says "Thousands of", which is true either way. Change it here, e.g. to
  // "5,900+" or "Tens of thousands of".
  productRange: "Thousands of",
  // Hotel groups in the "Our partners" logo strip under the home-page slider.
  // Transworld has asked each of these customers and they agreed to be shown
  // (December 2026); keep their written OKs on file. Logos live in
  // public/home-assets/img/partners. Remove an entry to drop a logo; an empty
  // list hides the strip.
  partnersTitle: "Our partners",
  partners: [
    { name: "Pan Pacific Hotels Group", logo: "/home-assets/img/partners/pan-pacific.webp" },
    { name: "Holiday Inn", logo: "/home-assets/img/partners/holiday-inn.webp" },
    { name: "Best Western Hotels & Resorts", logo: "/home-assets/img/partners/best-western.webp" },
    { name: "Hilton Hotels & Resorts", logo: "/home-assets/img/partners/hilton.webp" },
    { name: "Marriott", logo: "/home-assets/img/partners/marriott.webp" },
    { name: "Sandman Hotel Group", logo: "/home-assets/img/partners/sandman.webp" },
  ] as { name: string; logo: string }[],
};

/**
 * The site can live in a sub-folder (GitHub Pages serves it at /transworld-web).
 * Links made with next/link get that prefix automatically; plain <img src> and
 * fetch() paths don't, so wrap them in asset().
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string) {
  return path.startsWith("/") ? BASE_PATH + path : path;
}

/**
 * The current website (custom PHP). This site has the home page, the industry
 * pages, the category pages (/shop/), search (/search/) and the product pages
 * (/item/). Everything that does something (the Quote Basket, Easy Quote,
 * login, prices, favourites, newsletter, live chat) is the current site's own
 * page, so it all runs through Transworld's existing systems. Nothing here
 * takes orders or quotes or keeps customer details; the Login box sends
 * straight to the current site's login page.
 * Set NEXT_PUBLIC_OLD_SITE to "" to make the links relative, once both sites
 * share the domain.
 */
export const OLD_SITE = (process.env.NEXT_PUBLIC_OLD_SITE ?? "https://www.transworldimports.com").replace(/\/+$/, "");

/** A category's page on this site, from its key ("guest-bath/hair-dryers"); "" is All Categories. */
export const shopHref = (key: string) => (key ? `/shop/${key}/` : "/shop/");

/** This site's search results page. */
export const searchHref = (q: string) => `/search/?q=${encodeURIComponent(q)}`;

/** A page on the current site, e.g. old("/login.php"). Full URLs pass through. */
export function old(path: string) {
  return /^https?:/.test(path) ? path : OLD_SITE + path;
}

/**
 * True when this page is on the current site's own address (after launch,
 * www.transworldimports.com serves both sites), so the browser lets it talk
 * to the current site in the background with the visitor's own session.
 * False on previews at another address (GitHub Pages): there, "Add to Quote
 * Basket" is a plain form that takes the visitor to the Quote Basket.
 */
export function onOldSiteAddress() {
  return typeof window !== "undefined" && (OLD_SITE === "" || window.location.origin === OLD_SITE);
}

/** The current site's pages, as its own header, footer and home page link them. */
export const oldPages = {
  login: "/login.php",
  quoteBasket: "/cart/cart.php",
  easyQuote: "/easy-quote.php",
  favourites: "/favourites.php",
  categories: "/categories.php",
  allItems: "/products.php?keywords=",
  specials: "/specials.php",
  news: "/news.php",
  faq: "/faq.php",
  contact: "/contact.php",
  about: "/company-2-About-Us",
  history: "/company-3-History",
  terms: "/company-5-Terms--Conditions",
  // The newsletter sign-up is a pop-up on every page of the current site,
  // opened by this #news_letter anchor.
  newsletter: "/news.php#news_letter",
  /** The current site's search (GET, one field: keywords), where account customers see their prices. */
  search: (q: string) => `/products.php?keywords=${encodeURIComponent(q)}`,
  /**
   * The current site's background "add to Quote Basket": what its own Request
   * Quote buttons on its category pages call, without leaving the page (its
   * addToCart() script). It answers with the number of items now in the
   * basket, or -1 if the item was already in it. Listed in scripts/old-forms.mjs.
   */
  addInBackground: "/inc/addToCart.php",
  /** Switches the current site's prices to US or Canadian dollars. */
  currency: (c: "usd" | "cad") => `/categories.php?currency_sel=${c}`,
  support: "https://support.transworldimports.com",
  // Opened in a small window, as the current site does.
  chat: "https://vchat.transworldimports.com",
} as const;
