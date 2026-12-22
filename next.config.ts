import type { NextConfig } from "next";

/* Lane E — structure/security (2026-12-18).
   X-Frame-Options is SAMEORIGIN, not DENY: ResumeViewer embeds the
   same-origin /Swapnil_Thite_Resume.pdf in an iframe, and DENY would
   block even same-origin framing. SAMEORIGIN still stops other sites
   from framing this one.
   CSP ships Report-Only first: the page runs inline pre-paint scripts,
   data-URI fonts/images and WebGL (three.js), so an enforcing policy
   needs a violation-report pass before it can be tightened safely.
   Report-Only never blocks anything; it only surfaces violations in
   the browser console. Promote to Content-Security-Policy once clean. */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  {
    key: "Content-Security-Policy-Report-Only",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://vitals.vercel-insights.com",
      "frame-src 'self'",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      /* Old production host -> canonical host, permanent (308). First in
         the list so every old-host path (including /recruiter and
         /services) lands on the new host in one hop instead of being
         rewritten on the old host first. Preview/localhost hosts do not
         match the `has` host condition and are unaffected. */
      {
        source: "/:path*",
        has: [{ type: "host", value: "swapnil-portfolio-silk.vercel.app" }],
        destination: "https://swapnil-thite.vercel.app/:path*",
        permanent: true,
      },
      /* Shareable short route. Temporary (307), not permanent: the
         canonical URL stays "/" (see metadata.alternates in layout), so
         /services never becomes a duplicate indexable page — it just
         lands visitors in the right section. /recruiter is NOT here: it
         is a real route (src/app/recruiter/page.tsx) with its own
         recruiter metadata and canonical. */
      { source: "/services", destination: "/#services", permanent: false },
    ];
  },
};

export default nextConfig;
