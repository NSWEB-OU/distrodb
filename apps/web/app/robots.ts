import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: ["https://distrodb.xyz/sitemap.xml", "https://distrodb.xyz/sitemap-pages.xml"],
  };
}
