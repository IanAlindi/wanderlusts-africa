export type Destination = {
  title: string;
  description: string;
  image: string;
};

export const destinations: Destination[] = [
  {
    title: "Maasai Mara, Kenya",
    description:
      "Open plains, Maasai-led tracking and dawn balloon flights over the migration corridor — Kenya's most cinematic safari country, on private land where the herds move freely.",
    image: "/images/dest-maasai-mara.jpg",
  },
  {
    title: "Serengeti National Park, Tanzania",
    description:
      "Follow the Great Migration, track lions at dawn, and sleep beneath endless Serengeti skies — guided by local experts who know the land by instinct.",
    image: "/images/dest-serengeti.jpg",
  },
  {
    title: "Zanzibar Island, Tanzania",
    description:
      "White-sand beaches, turquoise water, spice farms, dhow sunsets, and the layered beauty of Stone Town. Zanzibar is where your journey slows down without losing its sense of wonder.",
    image: "/images/dest-zanzibar.jpg",
  },
  {
    title: "Victoria Falls, Zambia & Zimbabwe",
    description:
      "Known locally as Mosi-oa-Tunya — The Smoke That Thunders — Victoria Falls is not just seen. It is felt in your chest, heard before it appears, and remembered long after the mist dries.",
    image: "/images/dest-victoria-falls.jpg",
  },
  {
    title: "Maldives",
    description:
      "Private overwater villas, house reefs at your doorstep and quiet, sun-bleached days on your own slice of the Indian Ocean. Service is invisible. The water is not.",
    image: "/images/dest-maldives.jpg",
  },
  {
    title: "Italy — Rome, Tuscany, Amalfi, Naples, Sardinia",
    description:
      "From private dinners in Roman palazzos to vineyard mornings in Tuscany, cliffside Amalfi suites, the rawer pulse of Naples and Sardinia's emerald coves — one country, six distinct journeys.",
    image: "/images/dest-italy.jpg",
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
    image: "/images/exp-wildlife.jpg",
  },
  {
    title: "Beach Escapes",
    description:
      "Indian Ocean islands, overwater villas and quiet coastal hideaways with a beach you'll likely have to yourself.",
    image: "/images/exp-beach.jpg",
  },
  {
    title: "Cultural Journeys",
    description:
      "Time with artisans, elders and historians — invited into communities that rarely host outsiders.",
    image: "/images/exp-cultural.jpg",
  },
  {
    title: "Private Tours",
    description:
      "Itineraries shaped around your pace, your interests and your party — never grouped, never scripted.",
    image: "/images/exp-private.jpg",
  },
  {
    title: "Food & Wine Journeys",
    description:
      "Chefs' tables, harvest visits and tasting flights guided by people who make what you're drinking.",
    image: "/images/exp-food-wine.jpg",
  },
  {
    title: "Desert Expeditions",
    description:
      "Namib dunes, Saharan caravans and quiet camps where the silence becomes its own landscape.",
    image: "/images/exp-desert.jpg",
  },
];

export const memberExperiences: Experience[] = [
  {
    title: "Private Golf Escapes",
    description:
      "Tee times at members-only courses across Africa, the Mediterranean and the Gulf — paired with private aviation and on-property villas.",
    image: "/images/mem-golf.jpg",
  },
  {
    title: "Monaco Grand Prix Access",
    description:
      "Balcony suites above the harbour chicane, paddock invitations and post-race dinners at private residences along Côte d'Azur.",
    image: "/images/mem-monaco.jpg",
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
    image: "/images/mem-honeymoon.jpg",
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
      "A ceremonial beaded set rooted in Benin Kingdom tradition, where coral has long signified nobility and spiritual authority. Each bead is individually hand-drilled, strung in sequence by a master jeweller in Benin City, and finished with 22-karat gold-plated spacers. The weight and warmth of real coral makes this a piece that is felt as much as seen — substantial, ceremonial, and entirely one-of-a-kind.",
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
      "Cowrie shells have been used as currency, talisman, and adornment across sub-Saharan Africa for thousands of years. This layered necklace is handstrung by artisans in coastal Accra, combining sun-bleached natural cowries with hand-knotted linen cord in tonal shades. It wears beautifully alone or layered — light against the skin, resonant with the memory of the sea it came from.",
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
