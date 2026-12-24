import { getPosts, POST_CATEGORY_LABELS } from "@/lib/blog";

const BLOG_URL = "https://distrodb.xyz/blog";

const XML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

function escapeXml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => XML_ENTITIES[char]);
}

export async function GET(): Promise<Response> {
  const posts = await getPosts();

  const items = posts.map((post) => {
    const url = `${BLOG_URL}/${post.slug}`;
    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      <category>${POST_CATEGORY_LABELS[post.category]}</category>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
    </item>`;
  });

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>DistroDB Blog</title>
    <link>${BLOG_URL}</link>
    <atom:link href="${BLOG_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Guides, comparisons, reviews and news about Linux distributions.</description>
    <language>en</language>
${items.join("\n")}
  </channel>
</rss>
`;

  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
