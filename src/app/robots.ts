import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private payment links and the Payments Studio are never for search engines.
      disallow: ["/api/", "/pay/", "/studio"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
