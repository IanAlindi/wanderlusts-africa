/**
 * Canonical origin for the live site, used for metadata, sitemap and robots.
 *
 * Vercel sets VERCEL_PROJECT_PRODUCTION_URL to the project's production domain,
 * which keeps preview deployments from advertising the production origin.
 */
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://theafricanwanderlusts.com";
