/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Not a static export any more: the media admin needs API routes. The home page
  // is still pre-rendered and only rebuilt when media is saved (see lib/media-server.ts).
  // Bulk generation (scripts/sitegen.mjs) builds the same, already-checked
  // template hundreds of times — skip lint + type-check there for speed.
  ...(process.env.SITEGEN ? { eslint: { ignoreDuringBuilds: true }, typescript: { ignoreBuildErrors: true } } : {}),
  trailingSlash: true,
  // Import motion's pieces module by module, so the lazily loaded animation engine
  // (components/MotionProvider.tsx) really stays out of the first download.
  experimental: { optimizePackageImports: ["motion"] },
  // Vercel serves /public with max-age=0, so a returning phone re-checks every photo before
  // showing it. Site media and icons: cache a week, then refresh in the background.
  async headers() {
    const media = "public, max-age=604800, stale-while-revalidate=2592000";
    return [
      { source: "/events/:path*", headers: [{ key: "Cache-Control", value: media }] },
      { source: "/:file(icon.*|apple-icon.*|og-image.*)", headers: [{ key: "Cache-Control", value: media }] },
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
      { protocol: "https", hostname: "picsum.photos", pathname: "/**" },
    ],
  },
};

export default nextConfig;
