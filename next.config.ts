import type { NextConfig } from "next";

// 'unsafe-eval' يُضاف في التطوير فقط لأن محمّل HMR في `next dev` يستخدم eval؛
// CSP الإنتاج يبقى بلا unsafe-eval كما هو.
const isDev = process.env.NODE_ENV !== "production";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  output: "standalone",
  outputFileTracingRoot: __dirname,
  images: {
    // الشعار يستخدم quality={90} — يجب إدراج القيم المسموحة وإلا حذّر Next وسيكسر في Next 16
    qualities: [75, 90],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "base-uri 'self'",
              "frame-ancestors 'none'",
              "form-action 'self'",
              "img-src 'self' data:",
              "style-src 'self' 'unsafe-inline'",
              "font-src 'self' data:",
              // 'unsafe-eval' للتطوير فقط (HMR/Hot Reload) — لا يُطبَّق في الإنتاج.
              `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
              "connect-src 'self'",
              "object-src 'none'",
              "manifest-src 'self'",
              "upgrade-insecure-requests",
            ].join("; "),
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          ...(baseOrigin() ? [{ key: "Access-Control-Allow-Origin", value: baseOrigin() }] : []),
          { key: "Access-Control-Allow-Methods", value: "POST, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type" },
          { key: "Access-Control-Max-Age", value: "600" },
          { key: "Vary", value: "Origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Cross-Origin-Resource-Policy", value: "same-site" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        // المراجعة الداخلية قدرة تحت «الرقابة الداخلية وإدارة المخاطر» لا خدمة مستقلة.
        source: "/services/internal-audit",
        destination: "/services/internal-control#internal-audit",
        permanent: true,
      },
    ];
  },
};

function baseOrigin(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  if (!url) return "";
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

export default nextConfig;