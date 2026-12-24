import type {
  MediaDetail,
  PostCategory,
  PostDetail,
  PostSummary,
  RichTextNode,
} from "@distrodb/types";

const CMS_URL = process.env.CMS_URL ?? "http://localhost:3001";

export const POST_CATEGORY_LABELS: Record<PostCategory, string> = {
  guide: "Guide",
  comparison: "Comparison",
  review: "Review",
  news: "News",
};

// Relations are populated docs with depth=1, or just an id if the doc can't be read.
type Relation<T> = T | number | string | null;

type PayloadPost = {
  id: string | number;
  slug: string;
  // Drafts can miss any of the required fields.
  title?: string | null;
  excerpt?: string | null;
  category?: PostCategory | null;
  author?: string | null;
  publishedAt?: string | null;
  updatedAt: string;
  cover?: Relation<{ [Key in keyof MediaDetail]?: MediaDetail[Key] | null }>;
  relatedDistros?: Relation<{ slug: string }>[] | null;
  seo?: { title?: string | null; description?: string | null; noindex?: boolean | null } | null;
  content?: { root: { children: RichTextNode[] } } | null;
};

function toMedia(cover: PayloadPost["cover"]): MediaDetail | undefined {
  if (!cover || typeof cover !== "object") return undefined;
  const { url, alt, width, height } = cover;
  return url && width && height ? { url, alt: alt ?? "", width, height } : undefined;
}

function toSummary(doc: PayloadPost): PostSummary {
  return {
    id: String(doc.id),
    slug: doc.slug,
    title: doc.title ?? "Untitled",
    excerpt: doc.excerpt ?? "",
    category: doc.category ?? "guide",
    author: doc.author || undefined,
    publishedAt: doc.publishedAt ?? doc.updatedAt,
    updatedAt: doc.updatedAt,
    cover: toMedia(doc.cover),
    relatedDistros: (doc.relatedDistros ?? []).flatMap((distro) =>
      distro && typeof distro === "object" ? [distro.slug] : []
    ),
    noindex: Boolean(doc.seo?.noindex),
  };
}

async function fetchPosts(
  query: Record<string, string>,
  init: RequestInit = { next: { revalidate: 3600, tags: ["posts"] } }
): Promise<PayloadPost[]> {
  const params = new URLSearchParams({
    depth: "1",
    // Only the slug of a distro is needed, the rest comes from lib/distros.ts.
    "populate[distros][slug]": "true",
    ...query,
  });
  const res = await fetch(`${CMS_URL}/api/posts?${params}`, init);
  if (!res.ok) {
    throw new Error(`Failed to fetch posts from CMS: ${res.status} ${res.statusText}`);
  }
  const { docs } = (await res.json()) as { docs: PayloadPost[] };
  return docs;
}

/** Published posts, newest first. The CMS leaves out drafts and scheduled posts. */
export async function getPosts(): Promise<PostSummary[]> {
  const docs = await fetchPosts({
    limit: "1000",
    sort: "-publishedAt",
    "select[content]": "false",
  });
  return docs.map(toSummary);
}

/** For pages that must still build and render without the blog. */
export async function getPostsOrNone(): Promise<PostSummary[]> {
  try {
    return await getPosts();
  } catch (error) {
    console.warn("getPostsOrNone: posts unavailable -", error);
    return [];
  }
}

/** With `preview`, returns the latest saved draft instead of the published version. */
export async function getPost(slug: string, preview = false): Promise<PostDetail | undefined> {
  const query = { "where[slug][equals]": slug, limit: "1" };
  const [doc] = preview
    ? await fetchPosts(
        { ...query, draft: "true" },
        { cache: "no-store", headers: { "x-preview-secret": process.env.PREVIEW_SECRET ?? "" } }
      )
    : await fetchPosts(query);
  if (!doc) return undefined;

  return {
    ...toSummary(doc),
    seoTitle: doc.seo?.title || undefined,
    seoDescription: doc.seo?.description || undefined,
    content: doc.content?.root.children ?? [],
  };
}

/** Other posts to read next: the same distros count most, then the category, then the date. */
export function getRelatedPosts(
  post: PostSummary,
  posts: PostSummary[],
  limit: number
): PostSummary[] {
  const score = (other: PostSummary) =>
    2 * other.relatedDistros.filter((slug) => post.relatedDistros.includes(slug)).length +
    Number(other.category === post.category);
  return posts
    .filter((other) => other.slug !== post.slug)
    .toSorted((a, b) => score(b) - score(a))
    .slice(0, limit);
}
