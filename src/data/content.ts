export type Destination = {
  title: string;
  slug: string;
  description: string;
  longDescription: string;
  highlights: string[];
  bestTime: string;
  image: string;
};

export const destinations: Destination[] = [
  {
    title: "Maasai Mara, Kenya",
    slug: "maasai-mara",
    description:
      "Open plains, Maasai-led tracking and dawn balloon flights over the migration corridor — Kenya's most cinematic safari country, on private land where the herds move freely.",
    longDescription:
      "The Maasai Mara is Kenya's most cinematic safari country — wide golden plains where lions move at dawn and great herds cross the Mara River in season. We place you on private conservancies bordering the reserve, where vehicle numbers are limited and Maasai guides track game on foot and by instinct. Mornings can begin with a balloon flight over the migration corridor; evenings end around a fire beneath a sky thick with stars.",
    highlights: [
      "Private conservancy access with limited vehicles",
      "Dawn hot-air balloon flights over the plains",
      "Maasai-led walking safaris and night drives",
      "Great Migration river crossings in season",
    ],
    bestTime: "July – October",
    image: "/images/dest-mara-balloon.jpg",
  },
  {
    title: "Serengeti National Park, Tanzania",
    slug: "serengeti",
    description:
      "Follow the Great Migration, track lions at dawn, and sleep beneath endless Serengeti skies — guided by local experts who know the land by instinct.",
    longDescription:
      "Endless and elemental, the Serengeti holds the rhythm of the Great Migration year-round. We follow the herds across their seasonal arc — calving in the south, river crossings in the north — guided by local experts who read the land by instinct. Camps move with the wildlife, so you sleep where the action is, in canvas suites with nothing between you and the night but the sounds of the plain.",
    highlights: [
      "Mobile camps that follow the migration",
      "Expert local trackers and private game drives",
      "Calving season on the southern plains",
      "Northern Mara River crossings",
    ],
    bestTime: "Year-round",
    image: "/images/dest-serengeti-camp.jpg",
  },
  {
    title: "Zanzibar Island, Tanzania",
    slug: "zanzibar",
    description:
      "White-sand beaches, turquoise water, spice farms, dhow sunsets, and the layered beauty of Stone Town. Zanzibar is where your journey slows down without losing its sense of wonder.",
    longDescription:
      "Zanzibar is where the journey slows. White-sand beaches and turquoise shallows give way to spice farms, dhow sunsets, and the layered history of Stone Town, where Swahili, Arab and Indian influences meet in carved doorways and narrow lanes. We pair barefoot beach villas with private cultural mornings, so the island reveals both its stillness and its depth.",
    highlights: [
      "Private beachfront villas and house reefs",
      "Stone Town heritage walks with local historians",
      "Spice farm visits and Swahili cooking",
      "Sunset dhow sailing",
    ],
    bestTime: "June – October",
    image: "/images/dest-zanzibar-beach.jpg",
  },
  {
    title: "Victoria Falls, Zambia & Zimbabwe",
    slug: "victoria-falls",
    description:
      "Known locally as Mosi-oa-Tunya — The Smoke That Thunders — Victoria Falls is not just seen. It is felt in your chest, heard before it appears, and remembered long after the mist dries.",
    longDescription:
      "Known locally as Mosi-oa-Tunya — The Smoke That Thunders — Victoria Falls is felt before it is seen, heard long before it appears. We arrange private access from both the Zambian and Zimbabwean sides, sunrise flights over the gorge, and quiet sundowners on the Zambezi as elephants drink at the water's edge. It is raw, immense, and impossible to forget.",
    highlights: [
      "Private guided access from both countries",
      "Helicopter flights over the gorge",
      "Sunset Zambezi river cruises",
      "Devil's Pool at the falls' edge (seasonal)",
    ],
    bestTime: "June – August",
    image: "/images/dest-victoria-falls-heli.jpg",
  },
  {
    title: "Maldives",
    slug: "maldives",
    description:
      "Private overwater villas, house reefs at your doorstep and quiet, sun-bleached days on your own slice of the Indian Ocean. Service is invisible. The water is not.",
    longDescription:
      "Private overwater villas, a house reef at your doorstep, and quiet sun-bleached days on your own slice of the Indian Ocean. Service is invisible; the water is not. We select resorts for their privacy and their reefs, arrange seaplane transfers timed to the light, and design days that ask nothing of you beyond when to swim.",
    highlights: [
      "Private overwater and beach villas",
      "House reefs and guided diving",
      "Seaplane transfers timed to the light",
      "Private dining on sandbanks",
    ],
    bestTime: "November – April",
    image: "/images/dest-maldives-reef.jpg",
  },
  {
    title: "Italy — Rome, Tuscany, Amalfi, Naples, Sardinia",
    slug: "italy",
    description:
      "From private dinners in Roman palazzos to vineyard mornings in Tuscany, cliffside Amalfi suites, the rawer pulse of Naples and Sardinia's emerald coves — one country, five distinct journeys.",
    longDescription:
      "One country, several distinct journeys. Private dinners in Roman palazzos, vineyard mornings in Tuscany, cliffside suites on the Amalfi Coast, the rawer pulse of Naples, and the emerald coves of Sardinia. We thread them together with private transfers and a single point of contact, so the only thing you carry between cities is the anticipation of the next.",
    highlights: [
      "Private palazzo dinners in Rome",
      "Tuscan vineyard mornings",
      "Cliffside Amalfi Coast suites",
      "Sardinia's emerald coast",
    ],
    bestTime: "April – June, September – October",
    image: "/images/dest-italy-tuscany.jpg",
  },
  {
    title: "Cape Town, South Africa",
    slug: "cape-town",
    description:
      "Where mountain meets ocean — Table Mountain rising above a city of vineyards, beaches and bold creative energy, with golden-hour ascents and Winelands estates within easy reach.",
    longDescription:
      "Cape Town sits where mountain meets ocean — Table Mountain rising above a city of vineyards, beaches and bold creative energy. We base you in Camps Bay or along the Atlantic Seaboard, with private ascents of the mountain at golden hour, wine estates in nearby Constantia and Franschhoek, and coastal drives along Chapman's Peak. It is a city that rewards both stillness and curiosity.",
    highlights: [
      "Table Mountain at golden hour",
      "Cape Winelands estates — Constantia & Franschhoek",
      "Atlantic Seaboard beaches and Camps Bay",
      "Chapman's Peak coastal drive",
      "Cape Point and the peninsula",
    ],
    bestTime: "November – March",
    image: "/images/dest-capetown-cableway.jpg",
  },
];

export type Experience = {
  title: string;
  description: string;
  image: string;
};

export const experiences: Experience[] = [
  {
    title: "Wildlife Safaris",
    description:
      "Private game drives in low-density concessions, walking safaris with veteran trackers, and fly-camps under the stars.",
    image: "/images/exp-safari.jpg",
  },
  {
    title: "Beach Escapes",
    description:
      "Indian Ocean islands, overwater villas and quiet coastal hideaways with a beach you'll likely have to yourself.",
    image: "/images/exp-beach-villa.jpg",
  },
  {
    title: "Cultural Journeys",
    description:
      "Time with artisans, elders and historians — invited into communities that rarely host outsiders.",
    image: "/images/exp-cultural-dance.jpg",
  },
  {
    title: "Private Tours",
    description:
      "Itineraries shaped around your pace, your interests and your party — never grouped, never scripted.",
    image: "/images/exp-private-tour.jpg",
  },
  {
    title: "Food & Wine Journeys",
    description:
      "Chefs' tables, harvest visits and tasting flights guided by people who make what you're drinking.",
    image: "/images/exp-wine-tasting.jpg",
  },
  {
    title: "Festivals & Live Events",
    description:
      "VIP access to Tomorrowland and the world's great festivals — premium viewing, private transfers and accommodation held around the dates.",
    image: "/images/exp-festival.jpg",
  },
  {
    title: "Private Golf Escapes",
    description:
      "Tee times at exclusive courses across Africa, the Mediterranean and the Gulf — paired with private aviation and on-property villas.",
    image: "/images/exp-golf-bush.jpg",
  },
  {
    title: "Monaco Grand Prix Access",
    description:
      "Balcony suites above the harbour chicane, paddock invitations and post-race dinners at private residences along the Côte d'Azur.",
    image: "/images/exp-monaco-gp.jpg",
  },
  {
    title: "Tuscany Wine Journeys",
    description:
      "Closed-estate tastings with Brunello and Chianti producers, private cellar dinners and harvest mornings led by the winemaker.",
    image: "/images/mem-tuscany.jpg",
  },
  {
    title: "Bespoke Honeymoon Planning",
    description:
      "Privately designed honeymoons across two or three destinations, with concierge-managed transitions and a single point of contact throughout.",
    image: "/images/exp-honeymoon-sunset.jpg",
  },
];

export type Product = {
  name: string;
  slug: string;
  category: string;
  categoryGroup: "Jewellery" | "Fashion" | "Home Décor";
  blurb: string;
  description: string;
  price: string;
  image: string;
  origin: string;
  materials: string;
};

export const products: Product[] = [
  {
    name: "Coral Heritage Set",
    slug: "coral-heritage-set",
    category: "West African Jewellery",
    categoryGroup: "Jewellery",
    blurb: "Bold coral beads with gold accents.",
    description:
      "A ceremonial beaded set rooted in Benin Kingdom tradition, where coral has long signified nobility and spiritual authority. Each bead is individually hand-drilled, strung in sequence by a master jeweller in Benin City, and finished with 22-karat gold-plated spacers. The weight and warmth of real coral make this a piece that is felt as much as seen — substantial, ceremonial, and entirely one-of-a-kind.",
    price: "$118",
    image: "/images/product-coral-set.jpg",
    origin: "Benin City, Nigeria",
    materials: "Natural coral, 22k gold-plated brass",
  },
  {
    name: "Cowrie Shell Necklace",
    slug: "cowrie-shell-necklace",
    category: "Shell Jewellery",
    categoryGroup: "Jewellery",
    blurb: "Layered cowrie shell statement piece.",
    description:
      "Cowrie shells have been used as currency, talismans and adornment across sub-Saharan Africa for thousands of years. This layered necklace is handstrung by artisans in coastal Accra, combining sun-bleached natural cowries with hand-knotted linen cord in tonal shades. It wears beautifully alone or layered — light against the skin, resonant with the memory of the sea it came from.",
    price: "$96",
    image: "/images/product-cowrie-necklace.jpg",
    origin: "Accra, Ghana",
    materials: "Natural cowrie shells, hand-knotted linen cord",
  },
  {
    name: "Ankara Sun Hat",
    slug: "ankara-sun-hat",
    category: "Fashion Accessory",
    categoryGroup: "Fashion",
    blurb: "Wide brim with Ankara detail.",
    description:
      "Structured from natural straw and lined at the brim with hand-cut Ankara fabric in a deep indigo wax print, this wide-brim hat is made by a seamstress collective in Lagos. The interior band is lined in soft cotton, and the brim is reinforced with a hand-stitched wire edge that holds its arc in the wind. Equal parts shade and statement — made for the kind of travel that does not compromise on either.",
    price: "$74",
    image: "/images/product-ankara-hat.jpg",
    origin: "Lagos, Nigeria",
    materials: "Natural straw, Ankara wax-print cotton",
  },
  {
    name: "Royal Coral Necklace",
    slug: "royal-coral-necklace",
    category: "Statement Jewellery",
    categoryGroup: "Jewellery",
    blurb: "Regal beads with gold detailing.",
    description:
      "Inspired by the ceremonial regalia of the Oba's court, this multi-strand necklace is weighted with deep-red coral beads and punctuated by hand-cast brass pendants finished in 22-karat gold. Each pendant carries a symbol from Edo iconography — the hand, the bird, the face — worked by a fourth-generation metalsmith. It is designed to be worn with intention, at celebrations that deserve to be dressed accordingly.",
    price: "$132",
    image: "/images/product-royal-coral.jpg",
    origin: "Benin City, Nigeria",
    materials: "Natural coral, hand-cast brass, 22k gold finish",
  },
  {
    name: "Berber Painted Vase",
    slug: "berber-painted-vase",
    category: "Moroccan Home Décor",
    categoryGroup: "Home Décor",
    blurb: "Hand-painted ceramic vase.",
    description:
      "Wheel-thrown in a family workshop outside Fès that has operated for three generations, this ceramic vase is painted entirely by hand using mineral-based pigments that deepen rather than fade with age. The geometric Berber motifs are drawn freehand — no stencil, no transfer — by craftswomen who learned the patterns as children. Each piece is slightly different. It is a container for things, yes, but also for a particular kind of knowledge that resists mass production.",
    price: "$89",
    image: "/images/product-berber-vase.jpg",
    origin: "Fès, Morocco",
    materials: "Terracotta clay, mineral oxide pigments, hand-applied glaze",
  },
  {
    name: "Cowrie Gourd Set",
    slug: "cowrie-gourd-set",
    category: "Home Décor",
    categoryGroup: "Home Décor",
    blurb: "Natural gourds with cowrie detail.",
    description:
      "Dried and cured calabash gourds, each inlaid with a mosaic of natural cowrie shells and sealed with a beeswax finish. Made by artisans in the highlands of Rwanda, the gourds are harvested at full maturity, cleaned, and decorated in patterns unique to each maker. Displayed as a set on a surface or shelf, they carry the texture of the landscape they came from — unhurried, natural, quietly beautiful.",
    price: "$108",
    image: "/images/product-cowrie-gourd.jpg",
    origin: "Kigali, Rwanda",
    materials: "Calabash gourd, natural cowrie shells, beeswax",
  },
];

export type Testimonial = {
  quote: string;
  name: string;
  journey: string;
};

/**
 * Real client testimonials only. The Testimonials section hides itself
 * while this list is empty, so nothing invented is ever shown as genuine.
 * Add entries as clients give permission, e.g.
 *   { quote: "…", name: "A. Mwangi", journey: "Maasai Mara, 2026" }
 */
export const testimonials: Testimonial[] = [];

export const navLinks = [
  { label: "Destinations", href: "/#destinations" },
  { label: "Experiences", href: "/#experiences" },
  { label: "About Us", href: "/#about" },
  { label: "The Craft House", href: "/#shop" },
  { label: "Members", href: "/members" },
  { label: "Book a Trip", href: "/book" },
];

export const mainNavLinks = navLinks.slice(0, 4);
export const actionNavLinks = navLinks.slice(4);
