/**
 * Editable content for Satyabhan Singh's personal portfolio.
 *
 * Only information supplied by the client is stated as fact (name, roles, companies, dates, phone, website).
 * No achievements, revenue, clients, project values or metrics are invented.
 * Company logos: Orent's were supplied by the client; the others were taken from each company's own website.
 * Optional fields left empty are hidden on the page (email, linkedin).
 */

export const person = {
  name: "Satyabhan Singh",
  firstName: "Satyabhan",
  lastName: "Singh",
  title: "Vice President",
  company: "Orent Lighting and Poles",
  since: "November 2026",
  phone: "+91 95826 98718",
  phoneHref: "tel:+919582698718",
  website: "orentlighting.com",
  websiteHref: "https://orentlighting.com/",
  email: "", // add to show an email link
  linkedin: "", // add the correct profile URL to show it
  summary:
    "A lighting-industry professional whose career spans sales, marketing, business development and leadership — from building materials to decorative poles and outdoor lighting.",
  about: [
    "Satyabhan Singh is Vice President at Orent Lighting and Poles. His career began in business development for building materials and moved into the lighting and decorative poles industry, where he has worked in sales, marketing and leadership roles.",
    "Across six companies since 2013 he has worked with the people who shape a project: builders, contractors, dealers, architects and buyers. That breadth gives him a clear view of how lighting is specified, sold and delivered, and of the relationships that make it happen.",
  ],
};

export type Logo = { src: string; w: number; h: number };
export type Role = { company: string; role: string; period: string; start: number; current?: boolean; area: string; logo: Logo };

/** Logos (height 120px). The Orent "on dark" file is for dark backgrounds; the others sit on a light chip. */
export const logos = {
  orent: { src: "/images/logos/orent-on-light.png", w: 388, h: 120 },
  orentOnDark: { src: "/images/logos/orent-on-dark.png", w: 390, h: 120 },
  polux: { src: "/images/logos/polux.png", w: 515, h: 120 },
  mayfair: { src: "/images/logos/mayfair.png", w: 352, h: 120 },
  glowmac: { src: "/images/logos/glowmac.png", w: 958, h: 120 },
  finecrete: { src: "/images/logos/finecrete.png", w: 715, h: 120 },
  magicrete: { src: "/images/logos/magicrete.png", w: 456, h: 120 },
} satisfies Record<string, Logo>;

/** Reverse chronological. `area` is a neutral description of the field, not a claim of achievements. */
export const experience: Role[] = [
  { company: "Orent Lighting and Poles", role: "Vice President", period: "Nov 2026 — Present", start: 2026, current: true, area: "Lighting & decorative poles", logo: logos.orent },
  { company: "Polux Lighting and Poles", role: "Vice President", period: "Jul 2025 — Nov 2025", start: 2025, area: "Lighting & decorative poles", logo: logos.polux },
  { company: "Mayfair Lighting and Poles", role: "Marketing Manager", period: "Mar 2020 — Jul 2025", start: 2020, area: "Lighting & decorative poles", logo: logos.mayfair },
  { company: "Glowmac", role: "Senior Manager", period: "Sep 2018 — Feb 2020", start: 2018, area: "Senior management", logo: logos.glowmac },
  { company: "Finecrete Eco-crete", role: "Sales Manager", period: "Sep 2017 — Aug 2018", start: 2017, area: "Building materials", logo: logos.finecrete },
  { company: "Magicrete Building Solutions", role: "Business Development Manager", period: "Mar 2013 — Aug 2017", start: 2013, area: "Building materials", logo: logos.magicrete },
];

/** Career progression for the horizontal journey, oldest first. Chapter titles describe the type of role only. */
export const journey = [...experience].reverse().map((r, i) => ({
  ...r,
  chapter: ["Opening markets", "Leading sales", "Managing at senior level", "Marketing lighting", "Stepping up to VP", "Leading today"][i],
}));

export const expertise = [
  { title: "Business Development", text: "Finding and opening new markets, accounts and channels — the thread running through every role since 2013." },
  { title: "Sales Strategy", text: "Planning how products reach buyers: priorities, territories, pricing conversations and follow-through." },
  { title: "Marketing Management", text: "Five-plus years leading marketing for a lighting and poles company, from positioning to promotion." },
  { title: "Client Relationships", text: "Building the relationships with builders, contractors, dealers and buyers that every project depends on." },
  { title: "Market Development", text: "Growing presence in a market by understanding who specifies, who buys and who installs." },
  { title: "Lighting Industry Knowledge", text: "Working familiarity with decorative poles, street, landscape and architectural lighting categories." },
  { title: "Leadership & Business Growth", text: "Two Vice President roles in lighting and poles, responsible for the direction and growth of the business." },
];

/** Product categories associated with his industry experience. Images are real photographs from Unsplash (free Unsplash License), representative of each category, not his products. */
export const industry = [
  { name: "Decorative Lighting Poles", text: "Ornamental poles with scroll arms and lantern heads for promenades and heritage streets.", image: "/images/industry/decorative-poles.jpg", credit: { author: "Ravi K", url: "https://unsplash.com/photos/DaynHxHkf3k" } },
  { name: "Octagonal Poles", text: "Tapered octagonal steel poles, a workhorse for road and area lighting.", image: "/images/industry/octagonal-poles.jpg", credit: { author: "Mukesh Naik", url: "https://unsplash.com/photos/PZK-dEVBF9g" } },
  { name: "High Mast Poles", text: "Very tall masts with rings of floodlights for junctions, yards and open grounds.", image: "/images/industry/high-mast-poles.jpg", credit: { author: "Everest Louis", url: "https://unsplash.com/photos/1MFFxKafcu0" } },
  { name: "Garden Lighting", text: "Bollards and low-level lights that guide paths and soften gardens after dark.", image: "/images/industry/garden-lighting.jpg", credit: { author: "Stefan Hiienurm", url: "https://unsplash.com/photos/tfNRLxMuoW8" } },
  { name: "Landscape Lighting", text: "Uplights and accents that pick out trees, planting and features.", image: "/images/industry/landscape-lighting.jpg", credit: { author: "Manuel Tavarez Lora", url: "https://unsplash.com/photos/rF_cxyH5H-Y" } },
  { name: "Post Top Luminaires", text: "Globe and lantern heads mounted on short poles for walkways and plazas.", image: "/images/industry/post-top-luminaires.jpg", credit: { author: "Oxa Roxa", url: "https://unsplash.com/photos/hv13s2lfCJ0" } },
  { name: "Street Lighting", text: "Outreach-arm poles with LED heads for roads, estates and campuses.", image: "/images/industry/street-lighting.jpg", credit: { author: "Mikhail Arefiev", url: "https://unsplash.com/photos/8QWuXfJhN8k" } },
  { name: "Architectural Lighting", text: "Wall washers, uplights and linear accents that reveal facades and monuments.", image: "/images/industry/architectural-lighting.jpg", credit: { author: "houquan zhu", url: "https://unsplash.com/photos/PcbNQ3_sJdE" } },
  { name: "Outdoor LED Lighting", text: "Efficient LED floods, wall packs and area lights for outdoor spaces.", image: "/images/industry/outdoor-led-lighting.jpg", credit: { author: "engin akyurt", url: "https://unsplash.com/photos/wN88lyVXtO0" } },
];
