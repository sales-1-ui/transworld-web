// "Solutions" content from the client's improvement plan: the shop-by-industry
// pages. Plain data, safe to use in the browser. Category keys are looked up
// when the site is built (catOf in components/variants/app.tsx), so a category
// renamed in Blue Link fails the build instead of leaving a dead link.

export type Industry = {
  slug: string;
  name: string;
  /** For headings: "Popular for <audience>", "Get a quote for your <noun>". */
  audience: string;
  noun: string;
  title: string;
  /** The big heading at the top of the page; without one, the title is used. */
  headline?: string;
  intro: string;
  points: string[];
  /** Category keys to show, best first. (The product rows are hand-picked in data/industries.json.) */
  cats: string[];
  /** A header photo; without one the header shows four category pictures. focus is a CSS object-position. */
  photo?: { src: string; alt: string; focus?: string };
};

// From the plan's list; still to come: property developers, restaurants, commercial laundries.
// Add one by copying an entry; the client should approve each.
export const INDUSTRY_PAGES: Industry[] = [
  {
    slug: "hotels-and-resorts",
    name: "Hotels & Resorts",
    audience: "hotels and resorts",
    noun: "hotel or resort",
    title: "Hotel & resort supplies",
    headline: "Everything Your Hotel Needs. One Trusted Supplier.",
    intro: "Complete hotel supplies, guest amenities, linens and operational essentials, all from one Canadian supplier.",
    // "Competitive wholesale pricing" and "Canadian warehouse": wording from the
    // website review; Transworld should confirm it.
    points: ["One supplier", "Competitive wholesale pricing", "Canadian warehouse"],
    // The hotel-room photo from the home page's first slide (supplied for the
    // new site, December 2026): confirm Transworld owns it or has a licence
    // before launch, as for the home page.
    photo: { src: "/home-assets/img/hotel-room.jpg", alt: "A hotel guest room with a made-up king bed, white pillows and an upholstered bench", focus: "35% 55%" },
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
  },
  {
    slug: "vacation-rentals",
    name: "Vacation Rentals & Airbnb",
    audience: "vacation rentals",
    noun: "rentals",
    title: "Vacation rental & Airbnb supplies",
    intro:
      "Hotel-quality linens, guest amenities and fully stocked kitchens for short-term rentals. Outfit one suite or a whole portfolio of units.",
    points: ["Hotel-quality bedding and towels", "Kitchens: cookware, tableware, small appliances", "Order for one unit or fifty"],
    // Free stock photo (Unsplash License, no credit needed): Andrea Davis, https://unsplash.com/photos/bed-in-a-frame-cabin-bedroom-ntUCUjOiEM0
    photo: { src: "/home-assets/img/industry-vacation-rentals.jpg", alt: "A made bed with a patterned quilt in a bright wood-panelled cabin bedroom", focus: "50% 70%" },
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
  },
  {
    slug: "mining-and-lng-camps",
    name: "Mining & LNG Camps",
    audience: "mining and LNG camps",
    noun: "camp",
    title: "Mining & LNG camp supplies",
    intro:
      "Hard-wearing bedding, towels, laundry and housekeeping supplies for workforce accommodation, ordered in bulk from our Richmond, BC warehouse.",
    points: ["Beds, mattresses and bed-bug encasements", "Bulk bedding and towels", "Housekeeping, laundry and kitchen supplies"],
    // Free stock photo (Unsplash License, no credit needed): Julia Taubitz, https://unsplash.com/photos/large-industrial-plant-under-construction-near-water-with-cranes-ZzB7BPGCJlE
    photo: { src: "/home-assets/img/industry-mining-and-lng-camps.jpg", alt: "A large LNG plant with cranes on the shore, under a clear blue sky", focus: "55% 75%" },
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
  },
  {
    slug: "senior-living",
    name: "Senior Living",
    audience: "senior living",
    noun: "residence",
    title: "Senior living supplies",
    intro:
      "Comfortable, easy-care bedding, bath linens and personal care supplies for residents' suites, plus the laundry and housekeeping supplies to keep them fresh.",
    points: ["Easy-care bedding and mattress pads", "Personal care and first aid", "Laundry and housekeeping supplies"],
    // Free stock photo (Unsplash License, no credit needed): Age Cymru, https://unsplash.com/photos/caregiver-assisting-elderly-couple-with-coloring-bSXk1lOp8T0
    photo: { src: "/home-assets/img/industry-senior-living.jpg", alt: "A smiling caregiver helping two senior residents with a colouring activity in a bright room", focus: "60% 45%" },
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
  },
  {
    slug: "student-housing",
    name: "Student Housing",
    audience: "student housing",
    noun: "residence",
    title: "Student housing supplies",
    intro:
      "Twin bedding, towels, beds and suite essentials for student residences, ordered in bulk and ready for move-in day.",
    points: ["Twin bedding and mattress pads", "Beds, lamps, fridges and microwaves", "Bulk orders for move-in"],
    // Free stock photo (Unsplash License, no credit needed): Marc Wieland, https://unsplash.com/photos/modern-bedroom-with-desk-bed-and-city-view-f_mWO1Spf4w
    photo: { src: "/home-assets/img/industry-student-housing.jpg", alt: "A modern studio room with a study desk, a made bed, shelves and a city view", focus: "45% 60%" },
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
  },
  {
    slug: "spas-and-wellness",
    name: "Spas & Wellness",
    audience: "spas and wellness centres",
    noun: "spa",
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
      "foodservice/coffee-and-food-items/tea",
    ],
    // The plan asks for distinct, premium imagery for spas: Transworld's own robe and towel photo.
    photo: { src: "/home-assets/img/spa-linens-large.jpg", alt: "White bathrobe, towels and slippers on a spa bench" },
  },
  {
    slug: "gyms-and-fitness",
    name: "Gyms & Fitness",
    audience: "gyms and fitness facilities",
    noun: "facility",
    title: "Gym & fitness facility supplies",
    intro:
      "Locker-room and front-desk supplies: towels by the case, shower amenities, hair dryers and the cleaning supplies to keep every room spotless.",
    points: ["Hand and bath towels by the case", "Locker-room amenities and hair dryers", "Cleaning and waste supplies"],
    // Free stock photo (Unsplash License, no credit needed): Aalo Lens, https://unsplash.com/photos/modern-gym-with-treadmills-and-large-windows-uYnHRrm63uo
    photo: { src: "/home-assets/img/industry-gyms-and-fitness.jpg", alt: "A bright modern gym with treadmills, a wood floor and tall windows onto trees", focus: "35% 60%" },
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
