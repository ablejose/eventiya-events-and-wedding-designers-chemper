/**
 * This site's own page copy and photo placement (the editorial layout in
 * sections/editorial/*). Contact details, reviews, theme and menu still come from
 * events/active.json via config/site.ts.
 *
 * Photo paths are relative to media.base (public/events/<slug>/).
 * Headline parts: plain strings render as upright capitals, `{ em }` as the
 * italic serif accent.
 *
 * Photos and clips come from the wedding album and film Wink sent. STILL STOCK, because the
 * album has no food: styles/feast, the food photo (moment), and the create tiles sadya, buffet,
 * live and tables. No copy may present those as Wink's own work.
 */
export type Line = (string | { em: string })[];

export const hero = {
  /** Rendered as the page's <h1> (the big slogan below it is styled text), so it carries the local search terms. */
  kicker: "Catering & Event Management · Pathanapuram, Kollam",
  lines: [["Every feast,"], [{ em: "a" }, "celebration."]] as Line[],
  cta: "Plan Your Celebration",
  /** What the picture shows (alt text). */
  alt: "Wedding stage with brass lamps, jasmine garlands and flowers set for a Kerala wedding ceremony",
  video: {
    // With an empty src the poster shows alone, with a slow CSS zoom.
    src: "video/hero.mp4",
    poster: "video/hero-poster.webp",
    // Portrait screens get a portrait cut: fewer pixels to download, nothing cropped away on arrival.
    small: { media: "(max-aspect-ratio: 4/5)", src: "video/hero-m.mp4", poster: "video/hero-poster-m.webp" },
  },
};

/** Only facts that can be checked: the Google figures, and the menu below on this page. */
export const stats = [
  { value: "4.9", suffix: "★", label: "Google rating" },
  { value: "34", label: "Google reviews" },
  { value: "200", suffix: "+", label: "Dishes to choose from" },
  { value: "A–Z", label: "Catering, décor & events" },
];

export const moment = {
  lines: [["Great food"], [{ em: "brings everyone" }], ["to the table"]] as Line[],
  alt: "Wedding buffet with curries, biriyani and breads in gold and silver serving dishes",
  video: {
    src: "",
    poster: "video/moment-poster.webp",
    // Matches the card's own breakpoint: 4:5 below `sm`, 16:9 above.
    small: { media: "(max-width: 639px)", src: "", poster: "video/moment-poster-m.webp" },
  },
};

export const styles = {
  heading: [["Celebrations,"], [{ em: "catered and styled" }, "with care."]] as Line[],
  /** Rendered as the section's <h2>: the search terms live here, the display lines above stay decorative. */
  sub: "Wedding catering, event management & decoration in Pathanapuram, Kollam — the food and the setting, handled by one team",
  cta: "Plan this with us",
  cards: [
    {
      kicker: "Sadya & Wedding Feasts",
      title: ["Served on the leaf,", { em: "the way it should be" }] as Line,
      body: "A full Kerala sadya, a biriyani lunch or a dinner spread with appam and roasts. Choose every dish yourself, and we cook and serve it to your guest count.",
      image: "styles/feast.webp",
      alt: "Kerala sadya served on a banana leaf with rice, curries, pappadam and payasam",
    },
    {
      kicker: "Traditional Weddings",
      title: ["Rituals,", { em: "beautifully framed" }] as Line,
      body: "A flower-dressed mandap, brass lamps and warm light, with the seating and dining planned around the muhurtham so both families can simply be there.",
      image: "styles/traditional.webp",
      alt: "Lit brass lamps, banana leaves and flowers at a Kerala wedding ritual",
    },
    {
      kicker: "Receptions",
      title: ["A stage", { em: "to remember" }] as Line,
      body: "Flowers, warm light and a stage the whole hall can see, with dressed tables and dinner timed to the programme.",
      image: "styles/reception.webp",
      alt: "Bride and groom in rose garlands on a gold wedding stage with fresh flowers",
    },
    {
      kicker: "Outdoor & Evening Events",
      title: ["Evenings", { em: "under the lights" }] as Line,
      body: "Fairy lights, a buffet line and hot food served fresh, for engagements, birthdays, housewarmings and family get-togethers.",
      image: "styles/evening.webp",
      alt: "Couple under a canopy of fairy lights at an evening celebration",
    },
  ],
};

/** The collage — strongest frames first; `span` shapes the bento grid on desktop. */
export const collage = {
  heading: [["Moments"], [{ em: "worth" }, "keeping"]] as Line[],
  sub: "Stages, rituals and the small details, from real Kerala weddings.",
  items: [
    { src: "gallery/01.webp", span: "wide", alt: "Wedding stage with a gold backdrop, draped ceiling and blue and white flowers" },
    { src: "gallery/02.webp", span: "tall", alt: "Bride in a red silk saree before a floral wedding backdrop" },
    { src: "gallery/03.webp", span: "tall", alt: "Kerala bride in temple jewellery and mehndi" },
    { src: "gallery/04.webp", span: "wide", alt: "Floral arch at a wedding entrance as the couple arrive" },
    { src: "gallery/05.webp", span: "", alt: "Rose petal garlands on banana leaf" },
    { src: "gallery/06.webp", span: "", alt: "Lit brass lamp and flowers at a wedding ritual" },
    { src: "gallery/07.webp", span: "wide", alt: "Groom tying the thali as rose petals fall" },
    { src: "gallery/08.webp", span: "", alt: "Plate of jalebi and laddu" },
    { src: "gallery/10.webp", span: "tall", alt: "Newly married couple in the greenery" },
    { src: "gallery/09.webp", span: "wide", alt: "Hands joined in the kanyadaan ritual" },
    { src: "gallery/12.webp", span: "tall", alt: "Bride and groom in prayer at the temple" },
    { src: "gallery/11.webp", span: "wide", alt: "Priest beside lit brass lamps on a wedding stage" },
  ],
};

export const create = {
  heading: [["What", { em: "we" }, "do"]] as Line[],
  cta: "Plan Your Celebration",
  tiles: [
    { title: "Kerala Sadya", note: "The full banana-leaf feast", image: "create/sadya.webp" },
    { title: "Buffet & Dinners", note: "Biriyani, roasts and more", image: "create/buffet.webp" },
    { title: "Live Counters", note: "Cooked and served hot", image: "create/live.webp" },
    { title: "Table Styling", note: "Linen, centrepieces, seating", image: "create/tables.webp" },
    { title: "Stage & Mandap", note: "Florals, drapes and lamps", image: "create/stage.webp" },
    { title: "Entrance Décor", note: "A warm first impression", image: "create/entrance.webp" },
    { title: "Hall Draping", note: "Fabric, colour and crystal", image: "create/draping.webp" },
    { title: "Lighting", note: "Set for the evening", image: "create/lighting.webp" },
  ],
};

export const reviews = {
  heading: [["Kind words"], [{ em: "from the families" }, "we served"]] as Line[],
};

export const faq = {
  heading: [["Your", { em: "questions," }], ["answered"]] as Line[],
  items: [
    {
      q: "Do you provide catering in Pathanapuram?",
      a: "Yes. We're based at Maloor College PO, Chelikkuzhy, and cater weddings and events in and around Pathanapuram: Kerala sadya, biriyani lunches and full dinners. Pick your dishes in the menu section below and send the list to us on WhatsApp for a quote.",
    },
    {
      q: "Do you handle event management as well as catering?",
      a: "Yes. You can book catering on its own, or have us look after the event too: stage, entrance, lighting, seating and dining, with one team to talk to.",
    },
    {
      q: "Which areas do you cover?",
      a: "Pathanapuram and the nearby towns, including Punalur, Kottarakkara, Anchal, Adoor, Konni and Pathanamthitta, and Kollam town. For a venue elsewhere, send us your date and location and we'll confirm.",
    },
    {
      q: "What kinds of events do you take on?",
      a: "Weddings, engagements, receptions, birthdays, housewarmings and family get-togethers. If yours isn't listed, just ask.",
    },
    {
      q: "Can we choose our own food menu?",
      a: "Of course. Use the menu builder below to pick dishes course by course, or start from one of the ready-made menus, then send it to us on WhatsApp for a quote.",
    },
    {
      q: "How do we get a price?",
      a: "Send us your date, venue, guest count and the dishes you'd like on WhatsApp, or call us. The quote depends on the menu and the number of guests.",
    },
    {
      q: "How early should we book?",
      a: "As early as you can, especially for wedding-season weekends. Message us your date and we'll check availability.",
    },
  ],
};

/**
 * What the business offers, for the schema.org offer catalog (config/seo.ts). Search engines only —
 * keep it to services the page also shows.
 */
export const offerings: { name: string; description: string }[] = [
  { name: "Wedding catering", description: "Wedding catering in Pathanapuram and across Kollam district, from sadya to full dinner menus." },
  { name: "Kerala sadya catering", description: "Traditional banana-leaf sadya with payasam, cooked and served for your guest count." },
  { name: "Biriyani & buffet catering", description: "Biriyani lunches, buffets and non-veg dinner menus, chosen dish by dish." },
  { name: "Event management", description: "Planning and coordination for weddings, receptions and family events." },
  { name: "Stage & mandap decoration", description: "Wedding stages and mandaps with florals, drapes and lamps." },
  { name: "Entrance, lighting & hall décor", description: "Entrance arches, hall draping, table styling and evening lighting." },
  { name: "Birthday & family event catering", description: "Catering and décor for birthdays, engagements, housewarmings and get-togethers." },
];

/** The last picture before the contact details: a wide clip with one clear next step. */
export const closing = {
  lines: [["Now, let’s plan"], [{ em: "yours" }]] as Line[],
  sub: "Tell us the date, the place and roughly how many guests. We’ll take it from there.",
  cta: "Message us on WhatsApp",
  alt: "Rose petals falling on a couple during a Kerala wedding ceremony",
  video: {
    src: "video/closing.mp4",
    poster: "video/closing-poster.webp",
    small: { media: "(max-aspect-ratio: 4/5)", src: "video/closing-m.mp4", poster: "video/closing-poster-m.webp" },
  },
};
