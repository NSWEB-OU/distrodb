import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { PostDetail } from "@distrodb/types";
import { DistroTable } from "@/components/distro-table";
import { JsonLd } from "@/components/json-ld";
import { PageBody, PageWithIndex } from "@/components/page-body";
import { BAND_FOCUS, PageHeader } from "@/components/page-header";
import { PostList } from "@/components/post-list";
import { RichText } from "@/components/rich-text";
import { Section } from "@/components/section";
import {
  getPost,
  getPosts,
  getPostsOrNone,
  getRelatedPosts,
  POST_CATEGORY_LABELS,
} from "@/lib/blog";
import { formatReleaseDay } from "@/lib/catalog";
import { getAllDistros } from "@/lib/distros";
import { getHeadings, getReadingMinutes } from "@/lib/rich-text";
import { cn, toAbsoluteUrl } from "@/lib/utils";

const BASE_URL = "https://distrodb.xyz";
const RELATED_LIMIT = 3;

type PostPageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await getPostsOrNone();
  return posts.map(({ slug }) => ({ slug }));
}

async function loadPost(params: PostPageProps["params"]) {
  const [{ slug }, { isEnabled: preview }] = await Promise.all([params, draftMode()]);
  return { preview, post: await getPost(slug, preview) };
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { post, preview } = await loadPost(params);
  if (!post) return {};

  const title = post.seoTitle ?? post.title;
  const description = post.seoDescription ?? post.excerpt;
  const url = `${BASE_URL}/blog/${post.slug}`;
  const image = post.cover
    ? { ...post.cover, url: toAbsoluteUrl(BASE_URL, post.cover.url) ?? post.cover.url }
    : { url: "/placeholder.png", width: 1200, height: 630, alt: "DistroDB" };
  const index = !post.noindex && !preview;

  return {
    title,
    description,
    authors: [{ name: post.author ?? "DistroDB" }],
    alternates: {
      canonical: url,
      types: { "application/rss+xml": `${BASE_URL}/blog/rss.xml` },
    },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      siteName: "DistroDB",
      images: [image],
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      section: POST_CATEGORY_LABELS[post.category],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
    robots: {
      index,
      follow: true,
      googleBot: { index, follow: true, "max-image-preview": "large" },
    },
  };
}

function PostJsonLd({ post }: { post: PostDetail }) {
  const url = `${BASE_URL}/blog/${post.slug}`;
  const site = { "@type": "Organization", name: "DistroDB", url: BASE_URL };

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BlogPosting",
            headline: post.title,
            description: post.seoDescription ?? post.excerpt,
            url,
            mainEntityOfPage: url,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            articleSection: POST_CATEGORY_LABELS[post.category],
            image: toAbsoluteUrl(BASE_URL, post.cover?.url),
            author: post.author ? { "@type": "Person", name: post.author } : site,
            publisher: site,
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Blog", item: `${BASE_URL}/blog` },
              { "@type": "ListItem", position: 2, name: post.title, item: url },
            ],
          },
        ],
      }}
    />
  );
}

export default async function PostPage({ params }: PostPageProps) {
  const { post, preview } = await loadPost(params);
  if (!post) notFound();

  const [distros, posts] = await Promise.all([getAllDistros(), getPosts()]);
  const mentioned = distros.filter((distro) => post.relatedDistros.includes(distro.slug));
  const related = getRelatedPosts(post, posts, RELATED_LIMIT);
  const sections = getHeadings(post.content).filter(({ node }) => node.tag === "h2");
  const content = <RichText nodes={post.content} distros={distros} />;

  return (
    <main>
      <PostJsonLd post={post} />

      {preview && (
        <p className="bg-secondary px-4 py-2 text-center text-xs">
          Preview of the latest draft. {/* Not a Link: prefetching it would end the preview. */}
          <a href="/api/preview/exit" className="underline underline-offset-4">
            Exit preview
          </a>
        </p>
      )}

      <article>
        <PageHeader
          title={post.title}
          description={post.excerpt}
          breadcrumb={
            <nav aria-label="Breadcrumb" className="text-xs">
              <ol className="flex items-center gap-2">
                <li>
                  <Link
                    href="/blog"
                    className={cn("underline underline-offset-4 hover:no-underline", BAND_FOCUS)}
                  >
                    Blog
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li>{POST_CATEGORY_LABELS[post.category]}</li>
              </ol>
            </nav>
          }
          aside={
            post.cover && (
              <Image
                src={post.cover.url}
                alt={post.cover.alt}
                width={post.cover.width}
                height={post.cover.height}
                priority
                sizes="(max-width: 1024px) 100vw, 432px"
                className="aspect-video w-full object-cover"
              />
            )
          }
        >
          <p className="text-xs">
            {post.author ?? "DistroDB"}
            {" · "}
            <time dateTime={post.publishedAt}>{formatReleaseDay(post.publishedAt)}</time>
            {" · "}
            {getReadingMinutes(post.content)} min read
          </p>
        </PageHeader>

        <PageBody>
          {sections.length > 1 ? (
            <PageWithIndex items={sections.map(({ id, label }) => ({ id, label }))}>
              {content}
            </PageWithIndex>
          ) : (
            content
          )}
        </PageBody>
      </article>

      <PageBody>
        <div className="flex flex-col gap-10">
          {mentioned.length > 0 && (
            <Section id="post-distros" title="Distros in this post">
              <DistroTable distros={mentioned} />
            </Section>
          )}
          {related.length > 0 && (
            <Section id="post-related" title="Read next">
              <PostList posts={related} heading="h3" />
            </Section>
          )}
        </div>
      </PageBody>
    </main>
  );
}
