/**
 * All site copy lives here so it can be edited without touching components.
 *
 * Anything in [square brackets] is a PLACEHOLDER. Replace it with real,
 * verified information before publishing. Nothing in brackets is a real claim.
 */

export const profile = {
  name: "Satyabhan Singh",
  firstName: "Satyabhan",
  lastName: "Singh",
  title: "Vice President",
  company: "Orent Lighting and Poles",
  tagline: "Lighting up streets, campuses and landscapes with decorative poles and architectural lighting.",
  intro:
    "A business-development and marketing leader who has worked across building materials and lighting since 2013. Since 2020 Satyabhan has focused on taking decorative poles and outdoor luminaires from catalogue to cityscape, working with architects, contractors, developers and municipal buyers.",
  location: "[City, India]",
  email: "[email@example.com]",
  phone: "+91 95826 98718",
  phoneHref: "tel:+919582698718",
  website: "orentlighting.com",
  websiteHref: "https://orentlighting.com",
  linkedin: "[linkedin.com/in/your-profile]",
};

export type Role = {
  role: string;
  company: string;
  period: string;
  start: string;
  end: string;
  current?: boolean;
  summary: string;
  focus: string[];
  highlights: string[];
};

export const experience: Role[] = [
  {
    role: "Vice President",
    company: "Orent Lighting and Poles",
    period: "Nov 2026 — Present",
    start: "2026-11",
    end: "present",
    current: true,
    summary:
      "Leads the business at Orent Lighting and Poles, a supplier of decorative lighting poles and outdoor lighting.",
    focus: ["Business leadership", "Decorative poles", "Outdoor & architectural lighting", "Key accounts"],
    highlights: ["[Add a verified achievement or responsibility]", "[Add a second highlight]"],
  },
  {
    role: "Vice President",
    company: "Polux Light and Poles",
    period: "Jul 2025 — Nov 2025",
    start: "2025-07",
    end: "2025-11",
    summary:
      "Served as Vice President at Polux Light and Poles, working across decorative poles and lighting solutions.",
    focus: ["Sales leadership", "Dealer & project channels", "Product positioning"],
    highlights: ["[Add a verified achievement or responsibility]"],
  },
  {
    role: "Marketing Manager",
    company: "Mayfair Lighting and Poles",
    period: "Mar 2020 — Jul 2025",
    start: "2020-03",
    end: "2025-07",
    summary:
      "Five-plus years marketing Mayfair's range of lighting poles, post-top lights, LED street lighting and outdoor luminaires.",
    focus: ["Brand & product marketing", "Lighting poles", "Post-top lights", "LED street & outdoor lighting"],
    highlights: ["[Add a verified campaign, launch or market result]", "[Add a second highlight]"],
  },
  {
    role: "Sr. Manager",
    company: "Glowmac",
    period: "Sep 2018 — Feb 2020",
    start: "2018-09",
    end: "2020-02",
    summary: "Senior Manager at Glowmac, responsible for client accounts and business growth.",
    focus: ["Senior management", "Client accounts", "Market development"],
    highlights: ["[Add a verified achievement or responsibility]"],
  },
  {
    role: "Sales Manager",
    company: "Finecrete Eco-crete",
    period: "Sep 2017 — Aug 2018",
    start: "2017-09",
    end: "2018-08",
    summary:
      "Sales Manager at Finecrete Eco-crete, selling building-materials solutions to builders, contractors and dealers.",
    focus: ["Sales", "Building materials", "Builder & dealer accounts"],
    highlights: ["[Add a verified achievement or responsibility]"],
  },
  {
    role: "Business Development Manager",
    company: "Magicrete Building Solutions",
    period: "Mar 2013 — Aug 2017",
    start: "2013-03",
    end: "2017-08",
    summary:
      "Business development at Magicrete Building Solutions, a building-materials company known for AAC blocks and construction products, building relationships with builders, contractors and dealers.",
    focus: ["Business development", "Building materials", "Builder & contractor accounts", "Dealer network"],
    highlights: ["[Add a verified achievement or responsibility]"],
  },
];

export const products = [
  {
    name: "Decorative Poles",
    text: "Cast, fluted and heritage-style poles that turn a light point into a piece of streetscape architecture.",
    tag: "Signature",
  },
  {
    name: "Post-Top Lanterns",
    text: "Classic and contemporary lantern heads for promenades, gardens, townships and boulevards.",
    tag: "Landscape",
  },
  {
    name: "LED Street Lighting",
    text: "Efficient LED street and area luminaires for roads, campuses and industrial estates.",
    tag: "Infrastructure",
  },
  {
    name: "Garden & Bollard Lights",
    text: "Low-level pathway, bollard and garden lighting that guides people and frames landscapes.",
    tag: "Outdoor",
  },
  {
    name: "Facade & Accent Lighting",
    text: "Spot, flood and accent fixtures that bring buildings and monuments to life after dark.",
    tag: "Architectural",
  },
  {
    name: "Custom Projects",
    text: "Made-to-spec poles and fixtures for developers, architects and government projects.",
    tag: "Bespoke",
  },
];

export const stats = [
  { value: "2013", label: "Building businesses since", real: true },
  { value: "6+", label: "Years in lighting & poles", real: true },
  { value: "[00]+", label: "Projects lit (placeholder)", real: false },
  { value: "[00]+", label: "Cities served (placeholder)", real: false },
];

export const skills = [
  "Product & brand marketing",
  "B2B & institutional sales",
  "Dealer and distributor networks",
  "Project & tender business",
  "Team leadership",
  "Client relationships",
  "Market strategy",
  "Lighting product knowledge",
];
