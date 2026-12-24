import Image from "next/image";
import Link from "next/link";
import type { PostSummary } from "@distrodb/types";
import { POST_CATEGORY_LABELS } from "@/lib/blog";
import { formatReleaseDay } from "@/lib/catalog";

type PostListProps = {
  posts: PostSummary[];
  /** Level of the post titles, one below the list's own heading. */
  heading: "h2" | "h3";
};

export function PostList({ posts, heading: Heading }: PostListProps) {
  return (
    <ul className="-mt-6">
      {posts.map((post) => (
        <li
          key={post.id}
          className="group border-border relative flex flex-col-reverse gap-4 border-b py-6 sm:flex-row sm:justify-between sm:gap-8"
        >
          <div className="min-w-0">
            <p className="text-muted-foreground text-xs">
              <span className="text-primary">{POST_CATEGORY_LABELS[post.category]}</span>
              {" · "}
              <time dateTime={post.publishedAt}>{formatReleaseDay(post.publishedAt)}</time>
            </p>
            <Heading className="mt-2 text-base font-bold tracking-tight text-balance">
              {/* The link covers the row. */}
              <Link
                href={`/blog/${post.slug}`}
                className="group-hover:text-primary focus-visible:after:ring-ring/50 transition-colors outline-none after:absolute after:inset-0 focus-visible:after:ring-1"
              >
                {post.title}
              </Link>
            </Heading>
            <p className="text-foreground/80 mt-2 max-w-[75ch] text-sm leading-relaxed text-pretty">
              {post.excerpt}
            </p>
          </div>
          {post.cover && (
            <div className="border-border relative aspect-video w-full shrink-0 overflow-hidden border sm:w-52 sm:self-start">
              <Image
                src={post.cover.url}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, 208px"
                className="object-cover"
              />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
