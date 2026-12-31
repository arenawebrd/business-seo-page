export interface Branch {
  name: string;
  address: string;
  geo: { lat: number; lng: number };
  phone?: string;
}

export interface ServiceArea {
  /** Coverage radius in km around the HQ (business.geo), drawn on maps. */
  radiusKm?: number;
  /** Optional coverage polygon as [lat, lng] pairs (irregular service boundary). */
  polygon?: [number, number][];
}

// Single source of truth for the business identity and NAP data.
// To reuse this template for another business, edit this file first —
// components, pages, JSON-LD and metadata read from it.
export const business = {
  name: "Plumbing Co",
  legalName: "Plumbing Co Pty Ltd",
  tagline: "Honest plumbers. Same-day if we can.",
  description:
    "Licensed plumbers serving Melbourne's inner south since 2009. Upfront pricing, no call-out fee, and we clean up before we leave.",
  // Used in copy ("serving {region} since {founded}") and listings.
  city: "Melbourne",
  region: "Melbourne's inner south",
  // HTML lang / og:locale for the target market (e.g. en-AU, en-US, es-ES).
  locale: "en-AU",
  ogLocale: "en_AU",
  founded: 2009,
  jobsCompleted: 18420,
  licenseNumber: "VIC-PL-48217",
  abn: "12 345 678 910",
  address: {
    street: "12 Greville Street",
    suburb: "Prahran",
    state: "VIC",
    postcode: "3181",
    country: "AU",
    formatted: "12 Greville Street, Prahran VIC 3181",
  },
  // Coordinates for maps, JSON-LD geo and direction links.
  geo: { lat: -37.8509, lng: 144.9927 },
  // Multi-branch businesses: add extra pins here (HQ stays in address + geo).
  branches: [] as Branch[],
  // Service-area coverage drawn on maps: radius around HQ and/or a polygon.
  // Example polygon (Melbourne inner south): [[-37.83,144.96],[-37.83,145.04],[-37.90,145.04],[-37.90,144.96]]
  serviceArea: { radiusKm: 8 } as ServiceArea,
  phone: "(03) 9041 8200",
  phoneE164: "+61390418200",
  // Set a *mobile* number here (e.g. "+61412345678") to enable the floating
  // WhatsApp button. Landlines cannot use WhatsApp, so leave empty to hide it.
  whatsappNumber: "",
  email: "hello@plumbingco.com.au",
  hours: [
    { day: "Monday", open: "07:00", close: "18:00" },
    { day: "Tuesday", open: "07:00", close: "18:00" },
    { day: "Wednesday", open: "07:00", close: "18:00" },
    { day: "Thursday", open: "07:00", close: "18:00" },
    { day: "Friday", open: "07:00", close: "18:00" },
    { day: "Saturday", open: "08:00", close: "16:00" },
    { day: "Sunday", open: "Emergency only", close: "" },
  ],
  serviceAreas: [
    "Prahran",
    "South Yarra",
    "Windsor",
    "St Kilda",
    "Armadale",
    "Toorak",
    "Malvern",
    "Caulfield",
    "Elwood",
    "Brighton",
  ],
  socials: {
    google: "https://g.page/plumbing-co-prahran",
    instagram: "https://instagram.com/plumbingco",
    facebook: "https://facebook.com/plumbingco",
  },
  review: {
    rating: 4.9,
    count: 412,
    source: "Google",
  },
  // NOTE: the canonical site URL lives in astro.config.mjs (env SITE_URL).
  // Components read it via Astro.site — do not duplicate it here.
} as const;

export type Business = typeof business;
