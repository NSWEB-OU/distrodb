import Image from "next/image";
import Link from "next/link";
import { RssIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { PostSummary } from "@distrodb/types";
import { PostList } from "@/components/post-list";
import { BAND_BUTTON, BAND_BUTTON_SOLID, BAND_FOCUS } from "@/components/page-header";
import { Section } from "@/components/section";
import { POST_CATEGORY_LABELS } from "@/lib/blog";
import { formatReleaseDay } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const LATEST_LIMIT = 3;

type HomeLeadProps = {
  post: PostSummary;
};

/** Latest post as the home page's amber band. */
export function HomeLead({ post }: HomeLeadProps) {
  return (
    <section className="bg-primary text-primary-foreground px-4">
      <div
        className={cn(
          "mx-auto grid w-full max-w-7xl items-center gap-8 py-8 md:py-10 lg:gap-10",
          post.cover && "lg:grid-cols-[minmax(0,1fr)_27rem]"
        )}
      >
        <div className="min-w-0">
          <p className="text-xs">
            <span className="font-semibold">{POST_CATEGORY_LABELS[post.category]}</span>
            {" · "}
            <time dateTime={post.publishedAt}>{formatReleaseDay(post.publishedAt)}</time>
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-balance md:text-4xl">
            <Link
              href={`/blog/${post.slug}`}
              className={cn("hover:underline hover:underline-offset-4", BAND_FOCUS)}
            >
              {post.title}
            </Link>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-pretty">{post.excerpt}</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Link href={`/blog/${post.slug}`} className={cn(BAND_BUTTON_SOLID, "text-primary")}>
              Read this
            </Link>
            <Link href="/blog" className={BAND_BUTTON}>
              All posts
            </Link>
            <a href="/blog/rss.xml" className={BAND_BUTTON}>
              <HugeiconsIcon icon={RssIcon} />
              RSS feed
            </a>
          </div>
        </div>
        {post.cover && (
          <Link
            href={`/blog/${post.slug}`}
            className={cn("block", BAND_FOCUS)}
            tabIndex={-1}
            aria-hidden
          >
            <Image
              src={post.cover.url}
              alt=""
              width={post.cover.width}
              height={post.cover.height}
              priority
              sizes="(max-width: 1024px) 100vw, 432px"
              className="aspect-video w-full object-cover"
            />
          </Link>
        )}
      </div>
    </section>
  );
}

type HomeLatestProps = {
  posts: PostSummary[];
};

/** The posts after the lead, so the home page still reads as a front page. */
export function HomeLatest({ posts }: HomeLatestProps) {
  const latest = posts.slice(0, LATEST_LIMIT);
  if (latest.length === 0) return null;

  return (
    <Section
      id="latest"
      title={
        <span className="flex items-baseline justify-between gap-4">
          Latest
          <Link
            href="/blog"
            className="text-muted-foreground hover:text-foreground font-normal underline-offset-4 hover:underline"
          >
            All posts
          </Link>
        </span>
      }
    >
      <PostList posts={latest} heading="h3" />
    </Section>
  );
}
