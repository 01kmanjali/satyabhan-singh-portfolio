/**
 * Every piece of copy on the site lives here.
 *
 * Rules this content follows:
 * - Only facts supplied by the client are stated as facts (names, roles, dates, phone, website).
 * - No certifications, clients, project names, locations or statistics are invented.
 * - Images are illustrative 3D renders made for this site, and are labelled as such.
 * - Empty strings hide their UI element (e.g. leave `email` empty and no email row is shown).
 */

export const company = {
  name: "Orent Lighting and Poles",
  short: "Orent",
  tagline: "Decorative poles & lighting",
  website: "orentlighting.com",
  websiteHref: "https://orentlighting.com",
  phone: "+91 95826 98718",
  phoneHref: "tel:+919582698718",
  whatsapp: "919582698718",
  email: "", // add the business email to show it
  address: "", // add the business address to show it
  socials: [] as { label: string; href: string }[], // e.g. { label: "LinkedIn", href: "https://..." }
  intro:
    "Orent Lighting and Poles works in decorative poles, street lighting, architectural lighting and outdoor lighting, helping streets, campuses, parks and buildings look as good after dark as they do by day.",
  vision:
    "To make well-designed outdoor light the norm: poles and luminaires that are chosen as carefully as the architecture around them, and built to stay beautiful for years.",
};

export const person = {
  name: "Satyabhan Singh",
  firstName: "Satyabhan",
  lastName: "Singh",
  title: "Vice President",
  company: company.name,
  intro:
    "Satyabhan Singh leads Orent Lighting and Poles as Vice President. His career runs from business development in building materials to marketing and leadership in decorative lighting, so he understands both how projects are won and how the right pole makes a place feel finished.",
  photo: "/images/satyabhan-original.png",
};

/** Facts derived only from the supplied career history. */
export const highlights = [
  { value: "2013", label: "Building businesses since" },
  { value: "6", label: "Companies across building materials & lighting" },
  { value: "5+ yrs", label: "Marketing lighting poles at Mayfair" },
  { value: "2×", label: "Vice President roles in lighting & poles" },
];

export const expertise = [
  "Brand & product marketing",
  "Business development",
  "B2B & institutional sales",
  "Dealer and distributor networks",
  "Project & tender business",
  "Team leadership",
  "Decorative pole specification",
  "Outdoor lighting solutions",
];

export type Role = { role: string; company: string; period: string; current?: boolean; note: string };
export const experience: Role[] = [
  { role: "Vice President", company: "Orent Lighting and Poles", period: "Nov 2026 — Present", current: true, note: "Leads the business across decorative poles, street, architectural and outdoor lighting." },
  { role: "Vice President", company: "Polux Light and Poles", period: "Jul 2025 — Nov 2025", note: "Vice President in decorative poles and lighting solutions." },
  { role: "Marketing Manager", company: "Mayfair Lighting and Poles", period: "Mar 2020 — Jul 2025", note: "Marketed lighting poles, post-top lights, LED street and outdoor luminaires." },
  { role: "Sr. Manager", company: "Glowmac", period: "Sep 2018 — Feb 2020", note: "Senior manager responsible for client accounts and growth." },
  { role: "Sales Manager", company: "Finecrete Eco-crete", period: "Sep 2017 — Aug 2018", note: "Sales of building-material solutions to builders and dealers." },
  { role: "Business Development Manager", company: "Magicrete Building Solutions", period: "Mar 2013 — Aug 2017", note: "Business development with builders, contractors and dealers." },
];

export type Product = { slug: string; name: string; kicker: string; text: string; image: string; points: string[] };
export const products: Product[] = [
  {
    slug: "decorative-poles",
    name: "Decorative Lighting Poles",
    kicker: "Signature",
    text: "Heritage and contemporary poles with ornamental bases, scroll arms and lantern heads that turn a light point into streetscape architecture.",
    image: "/images/renders/product-decorative.jpg",
    points: ["Single, twin and multi-arm designs", "Lantern and post-top heads", "For promenades, townships, heritage zones"],
  },
  {
    slug: "street-lighting",
    name: "Street Lighting Poles",
    kicker: "Infrastructure",
    text: "Tall poles with outreach arms and LED heads for roads, highways, industrial estates and campus streets.",
    image: "/images/renders/product-street.jpg",
    points: ["Single and double outreach arms", "LED street luminaires", "For roads, estates and parking"],
  },
  {
    slug: "garden-lighting",
    name: "Garden Lighting",
    kicker: "Landscape",
    text: "Bollards, globe post-tops and low-level lights that guide people along paths and give gardens depth after dark.",
    image: "/images/renders/product-garden.jpg",
    points: ["Bollards and pathway lights", "Globe and lantern post-tops", "For parks, gardens, resorts"],
  },
  {
    slug: "architectural-lighting",
    name: "Architectural Lighting",
    kicker: "Facade",
    text: "Uplights, wall washers and linear accents that reveal the texture and rhythm of buildings and monuments.",
    image: "/images/renders/product-architectural.jpg",
    points: ["Uplights and wall washers", "Linear and accent lighting", "For facades, monuments, hotels"],
  },
  {
    slug: "custom-solutions",
    name: "Customized Lighting Solutions",
    kicker: "Bespoke",
    text: "Poles and fixtures made to a project's brief: arm count, height, finish, ornament and light head chosen to suit the place.",
    image: "/images/renders/product-custom.jpg",
    points: ["Made-to-brief designs", "Finish and ornament options", "For developers, architects, government"],
  },
];

/** Typical application settings. These are illustrative scenes, not completed projects. */
export const applications = [
  { slug: "boulevard", name: "Boulevards & promenades", text: "Rows of twin-lantern decorative poles give a main avenue rhythm, safety and a sense of arrival.", image: "/images/renders/scene-boulevard.jpg", before: "/images/renders/scene-boulevard-off.jpg", product: "Decorative lighting poles" },
  { slug: "plaza", name: "Plazas & heritage squares", text: "A multi-arm centrepiece pole anchors the square while globe post-tops define its edge.", image: "/images/renders/scene-plaza.jpg", before: "/images/renders/scene-plaza-off.jpg", product: "Customized solutions" },
  { slug: "campus", name: "Campuses & townships", text: "Street poles light the road while bollards guide pedestrians along shared walkways.", image: "/images/renders/scene-campus.jpg", before: "/images/renders/scene-campus-off.jpg", product: "Street lighting poles" },
  { slug: "park", name: "Parks & gardens", text: "Low bollards and globe post-tops keep paths readable without flattening the landscape.", image: "/images/renders/scene-garden.jpg", before: "/images/renders/scene-garden-off.jpg", product: "Garden lighting" },
  { slug: "facade", name: "Facades & monuments", text: "Uplights and a linear accent trace columns and arches, turning a building into a night-time landmark.", image: "/images/renders/scene-architectural.jpg", before: "/images/renders/scene-architectural-off.jpg", product: "Architectural lighting" },
];

/** What to get right in a pole or luminaire. Written as guidance, not as claims about a factory. */
export const quality = [
  { title: "Material", text: "The right body for the job: cast, fabricated or extruded metal chosen for the height, load and look the site needs." },
  { title: "Finish", text: "Surface preparation and coating decide how a pole looks after years of sun and rain. Colour and texture are chosen with the architecture." },
  { title: "Durability", text: "Foundations, wind load and ingress protection matter as much as appearance outdoors. Every specification starts there." },
  { title: "Customization", text: "Arm count, height, ornament, lantern style and light output can be shaped to the project rather than forced from a catalogue." },
];

export const enquiryTopics = ["Decorative lighting poles", "Street lighting poles", "Garden lighting", "Architectural lighting", "Customized solution", "Other"];
