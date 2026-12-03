// ─── Single place to edit business details, copy and photo paths ───
export const site = {
  name: "Wood Railings of LI",
  phone: "516 344 1000",
  phoneHref: "tel:+15163441000",
  email: "fc@woodrails.li",
  region: "Long Island, New York",
  // false = About, Services, Gallery and Contact pages are drafts.
  // Change with: node scripts/inner-pages.mjs on|off
  innerPages: false,
  // Catalog password: store the SHA-256 hash, never the plain password.
  // Change it with:  node scripts/set-catalog-password.mjs "NewPassword"
  catalogPasswordHash: "e363e60a18738eee33b2efe487a718c61e56283cba1f7fa68c25eb1d038842c4",
};

// Photos live in /public/images/gallery (full) and /gallery/thumb (small).
export const photo = (id: string) => `/images/gallery/${id}.webp`;
export const thumb = (id: string) => `/images/gallery/thumb/${id}.webp`;

export const img = {
  hero: photo("041"),
  about: photo("153"),
  workshop: photo("114"),
  materials: photo("062"),
  contact: photo("113"),
};

export const projects = [
  { n: "01", title: "Ornamental iron scrolls", sub: "Curved staircase with scrollwork panels and a wood handrail", src: photo("034") },
  { n: "02", title: "Modern open-riser stairs", sub: "Horizontal metal bars between square wood posts", src: photo("074") },
  { n: "03", title: "Geometric iron balusters", sub: "Dark handrail and posts with rectangle-pattern balusters", src: photo("129") },
  { n: "04", title: "Natural wood & box newels", sub: "Warm handrail, paneled newels and iron balusters", src: photo("071") },
];

export const types = [
  { t: "Wood railings", d: "Solid-wood handrails and posts made to follow your stairs exactly.", src: photo("088") },
  { t: "Wood balusters", d: "Square and turned wood balusters, ready to stain or paint.", src: photo("063") },
  { t: "Metal balusters", d: "Iron balusters in many patterns, paired with a wood handrail.", src: photo("143") },
  { t: "Ornamental iron", d: "Decorative scroll panels and balusters for a classic statement.", src: photo("027") },
  { t: "Horizontal & cable", d: "Clean horizontal lines for contemporary interiors.", src: photo("022") },
  { t: "Glass railings", d: "Clear glass panels under a slim wood handrail.", src: photo("030") },
  { t: "Posts & newels", d: "Box and paneled newel posts that anchor the staircase.", src: photo("010") },
  { t: "Handrail profiles", d: "A range of rail profiles, from round to flat-top.", src: photo("008") },
];

export const timeline = [
  { y: "Design", t: "Style & layout", d: "We help you choose the handrail profile, balusters and posts that suit the home." },
  { y: "Measure", t: "Free site survey", d: "Accurate on-site measurements so every part fits the first time." },
  { y: "Craft", t: "Made to order", d: "Rails and posts are cut, sanded and prepared to your drawings." },
  { y: "Install", t: "Clean installation", d: "Our installers fit, fasten and finish the railing, then tidy up." },
];

export const process = [
  { t: "Consultation", d: "A conversation about your staircase, the style you want and your budget.", src: photo("126") },
  { t: "Measurement", d: "A free on-site survey of every flight, landing and balcony.", src: photo("095") },
  { t: "Design", d: "Clear choices of rail, posts and balusters before we cut anything.", src: photo("009") },
  { t: "Production", d: "Precision milling, sanding and preparation of every component.", src: photo("151") },
  { t: "Installation", d: "Careful delivery and installation by our experienced team.", src: photo("152") },
];

export const woods = ["Red Oak", "White Oak", "Maple", "Poplar", "Ash", "Cherry", "Walnut"];

export const finishes = [
  { t: "Clear coat", d: "Protects the wood and brings out the natural grain.", src: photo("045") },
  { t: "Stain", d: "A range of tones, matched to your floors and trim.", src: photo("083") },
  { t: "Paint", d: "Smooth and durable, for a crisp painted railing.", src: photo("053") },
  { t: "Metal finishes", d: "Satin black and accent details such as brass shoes.", src: photo("157") },
];

export const strips = [
  ["001","016","021","038","058","068","072","085","091","101","106","116"],
  ["014","020","039","069","082","087","109","119","127","138","139","145"],
];
export const vipThumbs = ["011","036","105","117","141","146","149","162"];

// Page address when inner pages are live, homepage section while they are drafts.
export const link = (page: string, section: string) => (site.innerPages ? `/${page}` : `/#${section}`);
