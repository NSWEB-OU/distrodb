import type { Metadata } from "next";
import { RssIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PageBody } from "@/components/page-body";
import { BAND_BUTTON, PageHeader } from "@/components/page-header";
import { PostList } from "@/components/post-list";
import { getPosts } from "@/lib/blog";

const BLOG_URL = "https://distrodb.xyz/blog";
const TITLE = "Linux Blog - Guides, Comparisons & Reviews";
const DESCRIPTION =
  "Guides, comparisons, reviews and news about Linux distributions, to help you pick a distro and get the most out of it.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: BLOG_URL, types: { "application/rss+xml": `${BLOG_URL}/rss.xml` } },
  openGraph: {
    type: "website",
    url: BLOG_URL,
    title: `${TITLE} | DistroDB`,
    description: DESCRIPTION,
    siteName: "DistroDB",
    images: [{ url: "/placeholder.png", width: 1200, height: 630, alt: "DistroDB" }],
  },
  robots: { index: true, follow: true },
};

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <main>
      <PageHeader
        title="Blog"
        description="Guides, comparisons, reviews and news about Linux distributions."
      >
        <a href="/blog/rss.xml" className={BAND_BUTTON}>
          <HugeiconsIcon icon={RssIcon} />
          RSS feed
        </a>
      </PageHeader>

      <PageBody>
        {posts.length === 0 ? (
          <p className="border-border text-muted-foreground border px-4 py-12 text-center text-sm">
            No posts yet.
          </p>
        ) : (
          <PostList posts={posts} heading="h2" />
        )}
      </PageBody>
    </main>
  );
}
