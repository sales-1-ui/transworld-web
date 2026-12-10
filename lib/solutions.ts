// "Solutions" content from the client's improvement plan: shop-by-industry
// pages and Room-in-a-Box packages. Plain data, safe to use in the browser.
// Category keys are checked when the site is built (lib/solutions-server.ts),
// so a category renamed in Blue Link fails the build instead of a dead link.

/** The industry choices on every quote form. */
export const INDUSTRIES = [
  "Hotel or resort",
  "Motel",
  "Vacation rental / Airbnb",
  "Senior living",
  "Student housing",
  "Mining or LNG camp",
  "Property developer",
  "Restaurant / foodservice",
  "Spa or wellness",
  "Gym or fitness facility",
  "Commercial laundry",
  "Other",
] as const;

export type Industry = {
  slug: string;
  name: string;
  /** For headings: "Popular for <audience>", "Get a quote for your <noun>". */
  audience: string;
  noun: string;
  /** Pre-selected on the page's quote form. */
  formIndustry: (typeof INDUSTRIES)[number];
  title: string;
  intro: string;
  points: string[];
  /** Category keys to show, best first. The first two also get product rows. */
  cats: string[];
  /** The matching Room-in-a-Box package, if there is one. */
  pkg?: string;
  /** A header photo; without one the header shows four category pictures. */
  photo?: { src: string; alt: string };
};

// From the plan's list; still to come: property developers, restaurants, commercial laundries.
// Add one by copying an entry; the client should approve each.
export const INDUSTRY_PAGES: Industry[] = [
  {
    slug: "hotels-and-resorts",
    name: "Hotels & Resorts",
    audience: "hotels and resorts",
    noun: "hotel or resort",
    formIndustry: "Hotel or resort",
    title: "Hotel & resort supplies",
    intro:
      "Guest rooms, bathrooms, housekeeping and the lobby, supplied from one Richmond, BC warehouse. Tell us your room count and we'll quote the whole list.",
    points: ["Brand-name guest amenities", "Linens and towels by the case", "One quote for the whole property"],
    cats: [
      "amenities/amenity-collections",
      "bath-and-bed-linens/bath-linens",
      "bath-and-bed-linens/bed-linens",
      "bath-and-bed-linens/spa-linens",
      "guest-bath/hair-dryers",
      "appliances/kettles",
      "appliances/coffee-makers",
      "electronics/clock-radios",
      "furnishings/luggage-racks",
      "laundry",
      "housekeeping-and-maintenance/carts",
      "lobby/luggage-carts",
    ],
    pkg: "hotel-room",
  },
  {
    slug: "vacation-rentals",
    name: "Vacation Rentals & Airbnb",
    audience: "vacation rentals",
    noun: "rentals",
    formIndustry: "Vacation rental / Airbnb",
    title: "Vacation rental & Airbnb supplies",
    intro:
      "Hotel-quality linens, guest amenities and fully stocked kitchens for short-term rentals. Outfit one suite or a whole portfolio of units.",
    points: ["Hotel-quality bedding and towels", "Kitchens: cookware, tableware, small appliances", "Order for one unit or fifty"],
    cats: [
      "bath-and-bed-linens/bed-linens/sheets",
      "bath-and-bed-linens/bed-linens/duvet-cover",
      "bath-and-bed-linens/bed-linens/pillows",
      "bath-and-bed-linens/bath-linens/bath-towels",
      "amenities/amenity-collections",
      "housewares/cookware",
      "housewares/tableware",
      "housewares/kitchen-gadgets",
      "appliances/coffee-makers",
      "appliances/toasters",
      "appliances/kettles",
      "housekeeping-and-maintenance/cleaning",
    ],
    pkg: "airbnb-starter",
  },
  {
    slug: "mining-and-lng-camps",
    name: "Mining & LNG Camps",
    audience: "mining and LNG camps",
    noun: "camp",
    formIndustry: "Mining or LNG camp",
    title: "Mining & LNG camp supplies",
    intro:
      "Hard-wearing bedding, towels, laundry and housekeeping supplies for workforce accommodation, ordered in bulk from our Richmond, BC warehouse.",
    points: ["Beds, mattresses and bed-bug encasements", "Bulk bedding and towels", "Housekeeping, laundry and kitchen supplies"],
    cats: [
      "bath-and-bed-linens/bed-linens/sheets",
      "bath-and-bed-linens/bed-linens/blankets",
      "bath-and-bed-linens/bed-linens/pillows",
      "bath-and-bed-linens/bed-linens/mattress-pads",
      "bath-and-bed-linens/bed-linens/bed-bug-encasements",
      "furnishings/beds-and-mattresses",
      "bath-and-bed-linens/bath-linens/bath-towels",
      "laundry",
      "housekeeping-and-maintenance/carts",
      "housekeeping-and-maintenance/cleaning",
      "housekeeping-and-maintenance/waste-and-recycling",
      "foodservice",
    ],
    pkg: "workforce",
  },
  {
    slug: "senior-living",
    name: "Senior Living",
    audience: "senior living",
    noun: "residence",
    formIndustry: "Senior living",
    title: "Senior living supplies",
    intro:
      "Comfortable, easy-care bedding, bath linens and personal care supplies for residents' suites, plus the laundry and housekeeping supplies to keep them fresh.",
    points: ["Easy-care bedding and mattress pads", "Personal care and first aid", "Laundry and housekeeping supplies"],
    cats: [
      "bath-and-bed-linens/bed-linens/sheets",
      "bath-and-bed-linens/bed-linens/mattress-pads",
      "amenities/personal-care",
      "bath-and-bed-linens/bath-linens/bath-towels",
      "bath-and-bed-linens/bed-linens/blankets",
      "bath-and-bed-linens/bed-linens/pillows",
      "bath-and-bed-linens/bath-linens/wash-cloths",
      "guest-bath/shower-items",
      "appliances/kettles",
      "electronics/clock-radios",
      "laundry",
      "housekeeping-and-maintenance/cleaning",
    ],
    pkg: "senior-living",
  },
  {
    slug: "student-housing",
    name: "Student Housing",
    audience: "student housing",
    noun: "residence",
    formIndustry: "Student housing",
    title: "Student housing supplies",
    intro:
      "Twin bedding, towels, beds and suite essentials for student residences, ordered in bulk and ready for move-in day.",
    points: ["Twin bedding and mattress pads", "Beds, lamps, fridges and microwaves", "Bulk orders for move-in"],
    cats: [
      "bath-and-bed-linens/bed-linens/sheets",
      "bath-and-bed-linens/bed-linens/pillows",
      "furnishings/beds-and-mattresses",
      "appliances/refrigerators",
      "bath-and-bed-linens/bed-linens/mattress-pads",
      "bath-and-bed-linens/bed-linens/blankets",
      "bath-and-bed-linens/bed-linens/bed-bug-encasements",
      "bath-and-bed-linens/bath-linens/bath-towels",
      "furnishings/lamps",
      "appliances/microwaves",
      "furnishings/hangers",
      "housekeeping-and-maintenance/waste-and-recycling",
    ],
    // Furnished suites: the closest of the plan's six packages.
    pkg: "furnished-apartment",
  },
  {
    slug: "spas-and-wellness",
    name: "Spas & Wellness",
    audience: "spas and wellness centres",
    noun: "spa",
    formIndustry: "Spa or wellness",
    title: "Spa & wellness supplies",
    intro:
      "Plush robes and slippers, spa towels and premium amenity collections for day spas, wellness centres and hotel spas.",
    points: ["Robes and slippers", "Bath sheets and spa towels", "Premium amenity collections"],
    cats: [
      "bath-and-bed-linens/spa-linens/bathrobes",
      "bath-and-bed-linens/spa-linens/slippers",
      "bath-and-bed-linens/bath-linens/bath-sheets",
      "bath-and-bed-linens/bath-linens/bath-towels",
      "bath-and-bed-linens/bath-linens/hand-towels",
      "amenities/amenity-collections",
      "amenities/personal-care/personal-grooming",
      "guest-bath/hair-dryers",
      "guest-bath/mirrors",
      "guest-bath/shower-items",
      "amenities/baskets",
      "food-and-snacks/tea",
    ],
    // The plan asks for distinct, premium imagery for spas: Transworld's own robe and towel photo.
    photo: { src: "/img/spa-linens-large.jpg", alt: "White bathrobe, towels and slippers on a spa bench" },
  },
  {
    slug: "gyms-and-fitness",
    name: "Gyms & Fitness",
    audience: "gyms and fitness facilities",
    noun: "facility",
    formIndustry: "Gym or fitness facility",
    title: "Gym & fitness facility supplies",
    intro:
      "Locker-room and front-desk supplies: towels by the case, shower amenities, hair dryers and the cleaning supplies to keep every room spotless.",
    points: ["Hand and bath towels by the case", "Locker-room amenities and hair dryers", "Cleaning and waste supplies"],
    cats: [
      "bath-and-bed-linens/bath-linens/hand-towels",
      "bath-and-bed-linens/bath-linens/bath-towels",
      "housekeeping-and-maintenance/cleaning",
      "guest-bath/hair-dryers",
      "guest-bath/shower-items",
      "amenities/amenity-collections",
      "guest-bath/mirrors",
      "amenities/personal-care",
      "housekeeping-and-maintenance/carts",
      "housekeeping-and-maintenance/waste-and-recycling",
      "housekeeping-and-maintenance/vacuums",
      "lobby/matting",
    ],
  },
];

export type Package = {
  slug: string;
  name: string;
  /** Who it's for. */
  audience: string;
  blurb: string;
  /** What a typical package covers: a label and the category it links to. */
  includes: { label: string; cat: string }[];
};

// The six packages from the plan. Contents are typical starting points built
// from the catalogue; every quote is tailored, so nothing here is a fixed kit.
export const PACKAGES: Package[] = [
  {
    slug: "hotel-room",
    name: "Hotel Room Package",
    audience: "Hotels and motels",
    blurb: "Everything a guest room and bathroom need, ready for opening day.",
    includes: [
      { label: "Bed linens", cat: "bath-and-bed-linens/bed-linens" },
      { label: "Towels", cat: "bath-and-bed-linens/bath-linens" },
      { label: "Guest amenities", cat: "amenities/amenity-collections" },
      { label: "Hair dryer", cat: "guest-bath/hair-dryers" },
      { label: "Kettle or coffee maker", cat: "appliances/kettles" },
      { label: "Clock radio", cat: "electronics/clock-radios" },
      { label: "Iron & board", cat: "laundry" },
      { label: "Luggage rack", cat: "furnishings/luggage-racks" },
      { label: "Wastebasket", cat: "amenities/wastebaskets" },
    ],
  },
  {
    slug: "airbnb-starter",
    name: "Airbnb Starter Package",
    audience: "Vacation rental owners",
    blurb: "Bedding, bath and a working kitchen for a guest-ready rental.",
    includes: [
      { label: "Sheets & duvet covers", cat: "bath-and-bed-linens/bed-linens" },
      { label: "Pillows", cat: "bath-and-bed-linens/bed-linens/pillows" },
      { label: "Towels", cat: "bath-and-bed-linens/bath-linens" },
      { label: "Guest amenities", cat: "amenities/amenity-collections" },
      { label: "Cookware", cat: "housewares/cookware" },
      { label: "Tableware", cat: "housewares/tableware" },
      { label: "Coffee maker", cat: "appliances/coffee-makers" },
      { label: "Toaster", cat: "appliances/toasters" },
      { label: "Cleaning supplies", cat: "housekeeping-and-maintenance/cleaning" },
    ],
  },
  {
    slug: "workforce",
    name: "Workforce Accommodation Package",
    audience: "Mining and LNG camps",
    blurb: "Durable rooms for crews, with the laundry and housekeeping to keep them turning over.",
    includes: [
      { label: "Beds & mattresses", cat: "furnishings/beds-and-mattresses" },
      { label: "Sheets & blankets", cat: "bath-and-bed-linens/bed-linens" },
      { label: "Bed-bug encasements", cat: "bath-and-bed-linens/bed-linens/bed-bug-encasements" },
      { label: "Towels", cat: "bath-and-bed-linens/bath-linens" },
      { label: "Laundry", cat: "laundry" },
      { label: "Housekeeping carts", cat: "housekeeping-and-maintenance/carts" },
      { label: "Cleaning supplies", cat: "housekeeping-and-maintenance/cleaning" },
      { label: "Waste & recycling", cat: "housekeeping-and-maintenance/waste-and-recycling" },
    ],
  },
  {
    slug: "senior-living",
    name: "Senior Living Package",
    audience: "Retirement homes",
    blurb: "Comfortable, easy-care bedding and bath for residents' suites.",
    includes: [
      { label: "Sheets & blankets", cat: "bath-and-bed-linens/bed-linens" },
      { label: "Mattress pads", cat: "bath-and-bed-linens/bed-linens/mattress-pads" },
      { label: "Towels & wash cloths", cat: "bath-and-bed-linens/bath-linens" },
      { label: "Personal care", cat: "amenities/personal-care" },
      { label: "Kettles", cat: "appliances/kettles" },
      { label: "Clocks", cat: "electronics/clocks" },
      { label: "Laundry", cat: "laundry" },
      { label: "Housekeeping", cat: "housekeeping-and-maintenance" },
    ],
  },
  {
    slug: "furnished-apartment",
    name: "Furnished Apartment Package",
    audience: "Property developers",
    blurb: "Move-in ready suites: beds, lighting, linens and a full kitchen.",
    includes: [
      { label: "Beds & mattresses", cat: "furnishings/beds-and-mattresses" },
      { label: "Lamps", cat: "furnishings/lamps" },
      { label: "Bed linens", cat: "bath-and-bed-linens/bed-linens" },
      { label: "Towels", cat: "bath-and-bed-linens/bath-linens" },
      { label: "Cookware", cat: "housewares/cookware" },
      { label: "Tableware", cat: "housewares/tableware" },
      { label: "Microwave", cat: "appliances/microwaves" },
      { label: "Vacuum", cat: "housekeeping-and-maintenance/vacuums" },
    ],
  },
  {
    slug: "restaurant-opening",
    name: "Restaurant Opening Package",
    audience: "New restaurants",
    blurb: "Front and back of house: tableware, bar, kitchen and storage.",
    includes: [
      { label: "Tableware", cat: "housewares/tableware" },
      { label: "Barware", cat: "foodservice/barware" },
      { label: "Kitchenware", cat: "foodservice/kitchenware" },
      { label: "Food storage", cat: "foodservice/food-storage" },
      { label: "Bakeware", cat: "housewares/bakeware" },
      { label: "Kitchen linens", cat: "housewares/kitchen-linens" },
      { label: "Coffee urns", cat: "appliances/coffee-makers/coffee-urns" },
      { label: "Condiments", cat: "food-and-snacks/condiments" },
    ],
  },
];

export const packageBySlug = (slug: string) => PACKAGES.find((p) => p.slug === slug);
