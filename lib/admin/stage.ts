/**
 * Where admin data lives. Production uses the plain paths; local dev and preview
 * deployments get their own, because they share the same Blob stores: testing
 * must never overwrite the live site's media, passcode or uploads.
 */
const env = process.env.VERCEL_ENV === "production" ? "" : process.env.VERCEL_ENV || "local";

export const STORE_PATHS = {
  auth: env ? `admin/${env}/auth.json` : "admin/auth.json",
  media: env ? `site/${env}/media.json` : "site/media.json",
  /** Folder for uploaded files (the browser is told this by GET /api/admin/media/). */
  uploads: env ? `media-${env}/` : "media/",
} as const;
