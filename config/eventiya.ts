/**
 * EVENTIYA — this site's own page copy and photo placement (the editorial,
 * luxury-wedding layout in sections/eventiya/*). Contact details, reviews,
 * theme and menu still come from events/active.json via config/site.ts.
 *
 * Photo paths are relative to media.base (public/events/<slug>/).
 * Headline parts: plain strings render as upright capitals, `{ em }` as the
 * italic serif accent.
 */
export type Line = (string | { em: string })[];

export const hero = {
  /** Rendered as the page's <h1> (the big slogan below it is styled text), so it carries the local search terms. */
  kicker: "Event Management, Weddings & Catering · Chemperi, Kannur",
  lines: [["We create,"], [{ em: "you" }, "celebrate."]] as Line[],
  cta: "Plan Your Celebration",
  video: {
    src: "video/hero.mp4",
    poster: "video/hero-poster.webp",
    // Portrait screens get a portrait cut: fewer pixels to download, nothing cropped away on arrival.
    small: { media: "(max-aspect-ratio: 4/5)", src: "video/hero-m.mp4", poster: "video/hero-poster-m.webp" },
  },
};

// TODO(human): swap in Eventiya's real numbers (e.g. weddings styled, years in business, team size).
// Each entry: { value, suffix?, label }. Only facts the business can stand behind — it renders
// right under the hero. The four below are placeholders built from what the site can verify.
export const stats = [
  { value: "5.0", suffix: "★", label: "Google rating" },
  { value: "10", suffix: "+", label: "Wedding styles we design" },
  { value: "200", suffix: "+", label: "Dishes on our menu" },
  { value: "A–Z", label: "Décor, stage & catering" },
];

export const moment = {
  lines: [["Not just"], [{ em: "an event," }], ["A story told"], [{ em: "beautifully" }]] as Line[],
  video: {
    src: "video/moment.mp4",
    poster: "video/moment-poster.webp",
    // Matches the card's own breakpoint: 4:5 below `sm`, 16:9 above.
    small: { media: "(max-width: 639px)", src: "video/moment-m.mp4", poster: "video/moment-poster-m.webp" },
  },
};

export const styles = {
  heading: [["Celebrations,"], [{ em: "designed the way" }, "you dreamt them."]] as Line[],
  /** Rendered as the section's <h2>: the search terms live here, the display lines above stay decorative. */
  sub: "Wedding planning, event management & catering in Chemperi, Kannur — every Kerala celebration, styled end to end",
  cta: "Plan this with us",
  cards: [
    {
      kicker: "Traditional Weddings",
      title: ["Rituals,", { em: "rooted in grace" }] as Line,
      body: "Mandaps, nilavilakku and marigold — every ritual given its own stage, with the aisle, seating and lighting planned so the muhurtham flows calmly for both families.",
      image: "styles/traditional.webp",
      alt: "Glass-roof wedding mandap with a golden Ganesha backdrop, red carpet aisle and floral pillars",
    },
    {
      kicker: "Christian Weddings",
      title: ["White,", { em: "timeless and serene" }] as Line,
      body: "Arches, white roses and soft candlelight. From the church entrance to the reception stage, every space carries one calm, elegant look.",
      image: "styles/christian.webp",
      alt: "White gothic-arch Christian wedding stage with a mirrored aisle lined in white roses",
    },
    {
      kicker: "Haldi & Mehendi",
      title: ["Colour, music", { em: "and marigolds" }] as Line,
      body: "Swings, umbrellas, brass urulis and a riot of flowers — bright, playful sets made for the photos and the dancing that follow.",
      image: "styles/haldi.webp",
      alt: "Haldi swing decoration in marigold, rose and tassel garlands with pink cushions",
    },
    {
      kicker: "Receptions & Evenings",
      title: ["Nights that", { em: "glow" }] as Line,
      body: "Statement stages, fairy-light canopies and dining lawns styled for the evening — so the celebration looks as good at midnight as it did at sunset.",
      image: "styles/reception.webp",
      alt: "Night reception stage with glowing flame sculptures, floral pillars and a carpeted aisle",
    },
  ],
};

/** The collage — strongest frames first; `span` shapes the bento grid on desktop. */
export const collage = {
  heading: [["Our work,"], [{ em: "in" }, "full bloom"]] as Line[],
  sub: "Real celebrations, styled by our team",
  items: [
    { src: "gallery/01.webp", span: "wide", alt: "Illuminated wedding entrance arch with a glowing floral tunnel at Chemperi Meadows" },
    { src: "gallery/02.webp", span: "tall", alt: "Banquet hall draped in gold with crystal chandeliers and a floral aisle, decorated by Eventiya" },
    { src: "gallery/04.webp", span: "tall", alt: "White wedding stage decoration with cascading florals and fairy lights by Eventiya, Chemperi" },
    { src: "gallery/03.webp", span: "", alt: "Evening wedding dining lawn with red rose centrepieces under string lights" },
    { src: "gallery/07.webp", span: "", alt: "Kathakali artist and Mohiniyattam dancers with the bride and groom at a Kerala wedding" },
    { src: "gallery/05.webp", span: "wide", alt: "White arched wedding entrance with chandeliers, florals and a welcome board" },
    { src: "gallery/08.webp", span: "tall", alt: "Couple on a blue-lit wedding reception stage with a white sofa and florals" },
    { src: "gallery/06.webp", span: "", alt: "Courtyard canopy of fairy lights over yellow and purple drapes for an evening event" },
    { src: "gallery/09.webp", span: "", alt: "Night welcome lawn with lit WELCOME blocks and an arch of string lights" },
    { src: "gallery/10.webp", span: "tall", alt: "Haldi decoration with marigold strings, umbrellas and brass urulis by Eventiya, Kannur" },
    { src: "gallery/12.webp", span: "tall", alt: "Bride walking through a canopy of pink flowers with her family" },
    { src: "gallery/11.webp", span: "", alt: "Carved wooden Ganesha wedding mandap with brass lamps and fern planters" },
    { src: "gallery/13.webp", span: "", alt: "Gold wedding welcome frame with the couple's portrait, brass lamps and florals" },
  ],
};

export const create = {
  heading: [["What", { em: "we" }, "create"]] as Line[],
  cta: "Plan Your Celebration",
  tiles: [
    { title: "Stage & Mandap Décor", note: "Sculpted stages, florals and backdrops", image: "create/stage.webp" },
    { title: "Haldi & Mehendi Sets", note: "Colourful, playful, photo-ready", image: "create/haldi.webp" },
    { title: "Entrance & Welcome", note: "Arches, boards and first impressions", image: "create/entrance.webp" },
    { title: "Lighting & Canopies", note: "Fairy-light ceilings and mood lighting", image: "create/lighting.webp" },
    { title: "Dining & Table Styling", note: "Centrepieces, linen and seating", image: "create/dining.webp" },
    { title: "Cultural Performances", note: "Kathakali, Mohiniyattam & more", image: "create/cultural.webp" },
    { title: "Venue Draping", note: "Halls dressed in fabric and crystal", image: "create/draping.webp" },
    { title: "Traditional Mandaps", note: "Carved wood, brass and nilavilakku", image: "create/mandap.webp" },
  ],
};

export const reviews = {
  heading: [["Every word,"], [{ em: "a reflection of" }, "memories shared"]] as Line[],
};

export const faq = {
  heading: [["Your", { em: "questions," }], ["answered"]] as Line[],
  items: [
    {
      q: "Do you handle complete event management, or only the décor?",
      a: "Either. We can design the stage, mandap and venue on their own, or take on the full celebration — entrance, lighting, seating, dining, catering and cultural performances — and coordinate it on the day.",
    },
    {
      q: "Do you provide catering in Chemperi and Kannur?",
      a: "Yes. Along with the décor, we cater weddings and events across Chemperi and Kannur — a traditional Kerala sadya on banana leaf, biriyani feasts, or a full dinner with appam, roasts and desserts. Build your menu in the menu section below and send it to us on WhatsApp for a quote.",
    },
    {
      q: "Which areas do you cover?",
      a: "We're based at Pulikurumba, Chemperi, and work across Kannur district — Chemperi, Sreekandapuram, Payyavoor, Alakode, Naduvil, Thaliparamba, Iritty, Irikkur, Mayyil and Kannur town. For a venue further away, share your date and location and we'll confirm.",
    },
    {
      q: "Do you decorate Christian weddings, haldi and mehendi too?",
      a: "Yes. We style traditional Kerala weddings with mandaps and nilavilakku, Christian weddings with white arches and florals from the church entrance to the reception stage, colourful haldi and mehendi sets, and evening receptions.",
    },
    {
      q: "Do you manage birthdays and other family events?",
      a: "Yes. Besides weddings, we plan and decorate birthday parties, receptions and family celebrations in and around Chemperi and Kannur — décor, stage, lighting and catering, handled by one team.",
    },
    {
      q: "Can you recreate a look we saw on Instagram or Pinterest?",
      a: "Yes. Send your references on WhatsApp and we'll adapt them to your venue, your colours and your budget, and show you how it will come together.",
    },
    {
      q: "Can we choose our own food menu?",
      a: "Of course. Use the menu builder below to pick dishes course by course — or start from one of our classic menus — and send it to us on WhatsApp for a quote.",
    },
    {
      q: "How early should we book?",
      a: "As early as you can, especially for wedding-season weekends. Message us your date and we'll check availability straight away.",
    },
  ],
};

/**
 * What Eventiya offers, for the schema.org offer catalog (config/seo.ts). Search engines only —
 * keep it to services the business really provides (the same ones the page shows).
 */
export const offerings: { name: string; description: string }[] = [
  { name: "Wedding planning & decoration", description: "Complete wedding planning and décor in Chemperi and across Kannur district, from the entrance to the reception." },
  { name: "Stage & mandap decoration", description: "Wedding stages, traditional mandaps, florals and backdrops." },
  { name: "Haldi & mehendi decoration", description: "Colourful haldi and mehendi sets with marigolds, swings, umbrellas and brass urulis." },
  { name: "Christian wedding decoration", description: "White arches, roses and candlelight, from the church entrance to the reception stage." },
  { name: "Reception & evening event décor", description: "Reception stages, fairy-light canopies and dining lawns styled for the evening." },
  { name: "Catering", description: "Wedding and event catering: traditional Kerala sadya, biriyani feasts and non-veg dinner menus, built course by course." },
  { name: "Lighting & entrance décor", description: "Entrance arches, welcome boards, fairy-light ceilings and mood lighting." },
  { name: "Birthday & family event management", description: "Décor, stage, lighting and catering for birthdays, receptions and family celebrations." },
];
