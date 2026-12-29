import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

/**
 * What the browser may load: only this site's own files. The page has no forms, accounts or server code.
 * 'unsafe-inline' is needed because Next.js puts small scripts inside a prebuilt page, and the drawings use
 * inline styles. If the site ever shows text that visitors typed, move to nonces before doing so.
 */
const policy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
        ],
      },
      // textures and the pen pointer: a repeat visit does not have to ask for them again
      { source: "/:file(.*\\.(?:webp|png))", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      // not on the résumé: some browsers' PDF viewers stop working under a page policy
      { source: "/((?!.*\\.pdf$).*)", headers: [{ key: "Content-Security-Policy", value: policy }] },
    ];
  },
};
export default config;
