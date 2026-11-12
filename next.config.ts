import type { NextConfig } from "next";

/** Private payment pages: never indexed, and the link token never leaks in a Referer. */
const privatePaymentHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Referrer-Policy", value: "no-referrer" },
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
