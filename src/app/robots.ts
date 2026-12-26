import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/pricing",
          "/features",
          "/about",
          "/contact",
          "/privacy",
          "/privacy-policy",
          "/terms",
        ],
        disallow: [
          "/dashboard",
          "/my-work",
          "/portal",
          "/admin",
          "/workspaces",
          "/projects",
          "/deliverables",
          "/notifications",
          "/settings",
          "/payment",
          "/api",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
