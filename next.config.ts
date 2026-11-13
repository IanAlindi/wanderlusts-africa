import type { NextConfig } from "next";

/** Private payment pages: never indexed, and the link token never leaks to another site in a Referer. */
const privatePaymentHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  // same-origin, not no-referrer: no-referrer makes browsers send "Origin: null" on form posts,
  // which Next.js rejects as a cross-site Server Action. same-origin still sends nothing off-site.
  { key: "Referrer-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/pay/:path*", headers: privatePaymentHeaders },
      { source: "/studio/:path*", headers: privatePaymentHeaders },
      { source: "/api/paystack/:path*", headers: privatePaymentHeaders },
    ];
  },
};

export default nextConfig;
