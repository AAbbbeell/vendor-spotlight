export type VendorCategory = "food" | "fashion" | "tech" | "beauty" | "crafts" | "services";

export interface Vendor {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: VendorCategory;
  featured: boolean;
  banner: string;
  logo: string;
  gallery: string[];
  videos: string[];
  phone: string;
  whatsapp: string;
  email: string;
  website?: string;
  social: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
    tiktok?: string;
  };
  location: {
    address: string;
    lat: number;
    lng: number;
  };
  tags: string[];
}

export const categories: { value: VendorCategory; label: string; emoji: string }[] = [
  { value: "food", label: "Food & Drinks", emoji: "🍔" },
  { value: "fashion", label: "Fashion", emoji: "👗" },
  { value: "tech", label: "Tech & Gadgets", emoji: "💻" },
  { value: "beauty", label: "Beauty & Wellness", emoji: "💄" },
  { value: "crafts", label: "Arts & Crafts", emoji: "🎨" },
  { value: "services", label: "Services", emoji: "🛠️" },
];

export const eventInfo = {
  name: "The Grand Market 2026",
  tagline: "Discover Local Talent. Support Small Businesses.",
  date: "May 15-17, 2026",
  location: "City Convention Center, Downtown",
  description:
    "Join us for three days of amazing local vendors, live entertainment, and unforgettable experiences. From handcrafted goods to gourmet delights, The Grand Market brings together the best of our community.",
};

export const vendors: Vendor[] = [
  {
    id: "1",
    slug: "mama-js-kitchen",
    name: "Mama J's Kitchen",
    tagline: "Soul food that feeds the spirit",
    description:
      "Mama J's Kitchen serves authentic homestyle cooking passed down through three generations. From our signature jollof rice to perfectly spiced suya, every dish is made with love and the freshest local ingredients. We cater events of all sizes and offer takeaway platters perfect for sharing.",
    category: "food",
    featured: true,
    banner: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=200&h=200&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&h=400&fit=crop",
    ],
    videos: [],
    phone: "+1234567890",
    whatsapp: "+1234567890",
    email: "hello@mamajskitchen.com",
    website: "https://mamajskitchen.com",
    social: { instagram: "mamajskitchen", facebook: "mamajskitchen", tiktok: "mamajskitchen" },
    location: { address: "42 Market Street, Downtown", lat: 6.5244, lng: 3.3792 },
    tags: ["catering", "african food", "jollof", "suya"],
  },
  {
    id: "2",
    slug: "thread-culture",
    name: "Thread Culture",
    tagline: "Wear your story",
    description:
      "Thread Culture is a contemporary fashion brand blending African prints with modern streetwear. Each piece is designed and hand-finished in our local studio. We believe fashion should be bold, sustainable, and tell a story. Our collections feature limited-edition drops that celebrate cultural heritage.",
    category: "fashion",
    featured: true,
    banner: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=1200&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=200&h=200&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=400&fit=crop",
    ],
    videos: [],
    phone: "+1234567891",
    whatsapp: "+1234567891",
    email: "info@threadculture.com",
    social: { instagram: "threadculture", twitter: "threadculture" },
    location: { address: "15 Fashion Avenue, Arts District", lat: 6.4281, lng: 3.4219 },
    tags: ["african print", "streetwear", "sustainable", "handmade"],
  },
  {
    id: "3",
    slug: "gadget-hub",
    name: "Gadget Hub",
    tagline: "Tomorrow's tech, today",
    description:
      "Your one-stop shop for the latest gadgets, accessories, and tech solutions. From phone repairs to custom PC builds, Gadget Hub has you covered. We stock original accessories and offer competitive trade-in deals on smartphones and laptops.",
    category: "tech",
    featured: false,
    banner: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=200&h=200&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop",
    ],
    videos: [],
    phone: "+1234567892",
    whatsapp: "+1234567892",
    email: "sales@gadgethub.com",
    website: "https://gadgethub.com",
    social: { instagram: "gadgethub", facebook: "gadgethub" },
    location: { address: "88 Tech Plaza, Central Business District", lat: 6.4541, lng: 3.3947 },
    tags: ["phones", "laptops", "repairs", "accessories"],
  },
  {
    id: "4",
    slug: "glow-by-ada",
    name: "Glow by Ada",
    tagline: "Your skin, perfected",
    description:
      "Glow by Ada offers premium skincare consultations and natural beauty products formulated for all skin types. Our products are cruelty-free, paraben-free, and made with locally sourced botanical ingredients. Book a skin analysis session and discover your perfect routine.",
    category: "beauty",
    featured: true,
    banner: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=200&h=200&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&fit=crop",
    ],
    videos: [],
    phone: "+1234567893",
    whatsapp: "+1234567893",
    email: "hello@glowbyada.com",
    social: { instagram: "glowbyada", tiktok: "glowbyada" },
    location: { address: "7 Beauty Lane, Lekki", lat: 6.4698, lng: 3.5852 },
    tags: ["skincare", "natural", "cruelty-free", "beauty"],
  },
  {
    id: "5",
    slug: "palette-studio",
    name: "Palette Studio",
    tagline: "Art that speaks",
    description:
      "Palette Studio creates original artwork, custom portraits, and hand-painted murals. We also run weekend workshops for aspiring artists of all ages. Commission a piece for your home or office, or join one of our community paint-and-sip events.",
    category: "crafts",
    featured: false,
    banner: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1200&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=200&h=200&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=600&h=400&fit=crop",
    ],
    videos: [],
    phone: "+1234567894",
    whatsapp: "+1234567894",
    email: "create@palettestudio.com",
    social: { instagram: "palettestudio", facebook: "palettestudio" },
    location: { address: "22 Art Alley, Victoria Island", lat: 6.4281, lng: 3.4219 },
    tags: ["paintings", "portraits", "murals", "workshops"],
  },
  {
    id: "6",
    slug: "fix-it-pro",
    name: "Fix It Pro",
    tagline: "We fix everything",
    description:
      "From plumbing to electrical work, Fix It Pro provides reliable, same-day home repair services. Our certified technicians arrive fully equipped and ready to tackle any job. We offer transparent pricing with no hidden fees and a satisfaction guarantee on every service.",
    category: "services",
    featured: false,
    banner: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1200&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=200&h=200&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&h=400&fit=crop",
    ],
    videos: [],
    phone: "+1234567895",
    whatsapp: "+1234567895",
    email: "book@fixitpro.com",
    website: "https://fixitpro.com",
    social: { facebook: "fixitpro", instagram: "fixitpro" },
    location: { address: "100 Service Road, Ikeja", lat: 6.6018, lng: 3.3515 },
    tags: ["plumbing", "electrical", "repairs", "home service"],
  },
  {
    id: "7",
    slug: "brew-brothers",
    name: "Brew Brothers",
    tagline: "Craft coffee, crafted community",
    description:
      "Brew Brothers is an artisanal coffee brand roasting single-origin beans from across Africa. Our cold brews, pour-overs, and signature blends are served at markets and pop-ups across the city. We also sell whole bean and ground coffee for home brewing.",
    category: "food",
    featured: false,
    banner: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200&h=200&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600&h=400&fit=crop",
    ],
    videos: [],
    phone: "+1234567896",
    whatsapp: "+1234567896",
    email: "hello@brewbrothers.com",
    social: { instagram: "brewbrothers", tiktok: "brewbrothers" },
    location: { address: "5 Coffee Court, Surulere", lat: 6.5059, lng: 3.3509 },
    tags: ["coffee", "cold brew", "artisanal", "single-origin"],
  },
  {
    id: "8",
    slug: "luxe-leather",
    name: "Luxe Leather Co.",
    tagline: "Handcrafted leather, timeless style",
    description:
      "Luxe Leather Co. specializes in handcrafted leather goods — bags, wallets, belts, and custom pieces. Every item is cut and stitched by hand using premium full-grain leather. We offer personalization with monograms and custom colors.",
    category: "fashion",
    featured: false,
    banner: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=1200&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1563904092230-7ec217b65fe2?w=200&h=200&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1473188588951-666fce8e7c68?w=600&h=400&fit=crop",
    ],
    videos: [],
    phone: "+1234567897",
    whatsapp: "+1234567897",
    email: "orders@luxeleather.com",
    website: "https://luxeleather.com",
    social: { instagram: "luxeleatherco", facebook: "luxeleatherco" },
    location: { address: "33 Craft Lane, Yaba", lat: 6.5158, lng: 3.3752 },
    tags: ["leather", "bags", "wallets", "handcrafted", "custom"],
  },
];
