import type { MetadataRoute } from "next";
import { getPostsOrNone } from "@/lib/blog";
import { FEATURED_COMPARISONS } from "@/lib/comparisons";
import { getDistrosOrNone } from "@/lib/distros";

const BASE_URL = "https://distrodb.xyz";

const STATIC_ROUTES: {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}[] = [
  { path: "", changeFrequency: "daily", priority: 1.0 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { path: "/wizard", changeFrequency: "monthly", priority: 0.6 },
  { path: "/glossary", changeFrequency: "monthly", priority: 0.6 },
  { path: "/popularity", changeFrequency: "weekly", priority: 0.6 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/resources", changeFrequency: "monthly", priority: 0.5 },
  { path: "/roadmap", changeFrequency: "monthly", priority: 0.5 },
  { path: "/changelog", changeFrequency: "weekly", priority: 0.5 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.3 },
  { path: "/terms", changeFrequency: "monthly", priority: 0.3 },
  { path: "/support", changeFrequency: "monthly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map(
    ({ path, changeFrequency, priority }) => ({
      url: `${BASE_URL}${path}`,
      changeFrequency,
      priority,
    })
  );

  const distros = await getDistrosOrNone();

  const distroEntries: MetadataRoute.Sitemap = distros.map((distro) => ({
    url: `${BASE_URL}/distros/${distro.slug}`,
    lastModified: distro.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const comparisonEntries: MetadataRoute.Sitemap = FEATURED_COMPARISONS.map(({ href }) => ({
    url: `${BASE_URL}${href}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const posts = await getPostsOrNone();

  const postEntries: MetadataRoute.Sitemap = posts
    .filter((post) => !post.noindex)
    .map((post) => ({
      url: `${BASE_URL}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [...staticEntries, ...distroEntries, ...comparisonEntries, ...postEntries];
}
