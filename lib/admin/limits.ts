/**
 * Every limit the media admin enforces, in one place. The admin page checks these
 * before uploading (fast feedback) and the server checks them again before saving
 * (the real gate: a browser can be bypassed, the server can't).
 */
export const LIMITS = {
  image: {
    /** What the browser may upload after it has resized and compressed the photo. */
    types: ["image/webp", "image/jpeg", "image/png"],
    maxBytes: 2 * 1024 * 1024,
    /** Largest original photo we'll try to read in the browser before compressing. */
    maxInputBytes: 40 * 1024 * 1024,
  },
  video: {
    types: ["video/mp4"],
    maxBytes: 10 * 1024 * 1024,
    /** Above this the page gets noticeably slower on mobile data: allowed, but the admin warns. */
    warnBytes: 4 * 1024 * 1024,
    maxSeconds: 7,
    /** Phones round clip lengths; a "7 s" export can measure 7.03 s. */
    toleranceSeconds: 0.25,
    /** H.264 only: HEVC (iPhone "High Efficiency") doesn't play in Chrome or on most Android phones. */
    codecs: ["avc1", "avc3"],
  },
  collage: { min: 4, max: 24 },
  alt: { max: 160 },
  passcode: { min: 4, max: 12 },
  /** 5 wrong tries, then a lock that doubles each time (5 min, 10, 20 … up to a day). */
  lockout: { freeTries: 5, baseMinutes: 5, maxMinutes: 24 * 60 },
  sessionHours: 8,
} as const;

/** How the browser resizes each kind of photo before upload. `crop` = cover-crop to exactly w×h. */
export const IMAGE_SPECS = {
  style: { w: 720, h: 900, crop: true, q: 0.8, minLong: 700 },
  gallery: { long: 1400, q: 0.78, minLong: 1000 },
  thumb: { long: 760, q: 0.72 },
  create: { w: 640, h: 640, crop: true, q: 0.75, minLong: 500 },
  poster: { long: 1280, q: 0.75 },
  // The big picture at the top of the page: wide screens, and a tall crop for phones.
  hero: { w: 1920, h: 1080, crop: true, q: 0.78, minLong: 1200 },
  heroPhone: { w: 864, h: 1536, crop: true, q: 0.78, minLong: 1000 },
  // The photo under the "Great food" statement: a 16:9 frame for wider screens, a 4:5 crop for phones.
  stage: { w: 1920, h: 1080, crop: true, q: 0.8, minLong: 1200 },
  stagePhone: { w: 864, h: 1080, crop: true, q: 0.8, minLong: 900 },
} as const;

export type ImageSpec = { w?: number; h?: number; long?: number; crop?: boolean; q: number; minLong?: number };

export const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(bytes < 1024 * 1024 ? 2 : 1)} MB`;
