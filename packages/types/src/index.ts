export type ReleaseModel = "rolling" | "fixed" | "semi-rolling";
export type DifficultyLevel = "beginner" | "intermediate" | "advanced";

export type DistroDetail = {
  id: string;
  slug: string;
  name: string;
  description: string;
  longDescription: string;
  img: string | undefined;
  imgFit?: "cover" | "contain";
  screenshots: string[];
  tags: string[];
  base: string | null;
  desktopEnvironments: string[];
  packageManager: string;
  initSystem: string;
  architecture: string[];
  releaseModel: ReleaseModel;
  latestVersion: string;
  releaseDate: string | null;
  website: string;
  docs: string;
  download: string;
  /** DistroSea slug (https://distrosea.com/select/<slug>/) for in-browser test drives. Omit if unsupported. */
  distroSea?: string;
  highlights: string[];
  difficulty: DifficultyLevel;
  verified: boolean;
  updatedAt: string;
};

export type RoadmapStatus = "done" | "in-progress" | "upcoming" | "planned";

export type RoadmapIcon =
  | "database"
  | "computer"
  | "filter"
  | "source-code"
  | "star"
  | "rocket"
  | "idea"
  | "chart"
  | "shield"
  | "global"
  | "target"
  | "flag"
  | "puzzle";

export type RoadmapItemDetail = {
  id: string;
  icon: RoadmapIcon;
  title: string;
  description: string;
  status: RoadmapStatus;
  quarter?: string;
  order: number;
};

export type ChangelogTag = "database" | "ui" | "feature" | "fix" | "roadmap" | "performance";

export type ChangelogEntryDetail = {
  id: string;
  slug: string;
  version: string;
  date: string;
  title: string;
  tags: ChangelogTag[];
  /** Markdown body, rendered via next-mdx-remote (apps/web/lib/changelog.ts). */
  content: string;
};

export type PostCategory = "guide" | "comparison" | "review" | "news";

export type MediaDetail = {
  url: string;
  alt: string;
  width: number;
  height: number;
};

/** A blog post without its body, for lists. */
export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: PostCategory;
  /** Unset for posts published under the site's name. */
  author?: string;
  publishedAt: string;
  updatedAt: string;
  cover?: MediaDetail;
  /** Slugs of the distros the post is about. */
  relatedDistros: string[];
  noindex: boolean;
};

export type PostDetail = PostSummary & {
  seoTitle?: string;
  seoDescription?: string;
  content: RichTextNode[];
};

/** A related document in rich text: just an id if it can't be read, e.g. an unpublished post. */
type RichTextRelation<T> = T | number | string | null;

/**
 * Lexical nodes the post editor can produce (apps/cms/src/editor/post-editor.ts).
 * `format` of a text node is a bitmask, see apps/web/components/rich-text.tsx.
 */
export type RichTextNode =
  | { type: "paragraph" | "quote" | "tablerow"; children: RichTextNode[] }
  | { type: "heading"; tag: "h2" | "h3" | "h4"; children: RichTextNode[] }
  | { type: "list"; listType: "bullet" | "number" | "check"; children: RichTextNode[] }
  | { type: "listitem"; checked?: boolean; children: RichTextNode[] }
  | { type: "text"; text: string; format: number }
  | { type: "linebreak" | "tab" | "horizontalrule" }
  | {
      type: "link" | "autolink";
      fields: {
        linkType?: "custom" | "internal";
        url?: string | null;
        newTab?: boolean | null;
        doc?: {
          relationTo: "posts" | "distros";
          value: RichTextRelation<{ slug?: string | null }>;
        } | null;
      };
      children: RichTextNode[];
    }
  | {
      type: "upload";
      value: RichTextRelation<{
        url?: string | null;
        alt?: string | null;
        width?: number | null;
        height?: number | null;
      }>;
      fields?: { caption?: string | null } | null;
    }
  | { type: "table"; children: RichTextNode[] }
  | {
      type: "tablecell";
      /** Bitmask: 1 for cells of a header row, 2 for cells of a header column. */
      headerState: number;
      colSpan?: number;
      rowSpan?: number;
      children: RichTextNode[];
    }
  | { type: "block"; fields: RichTextBlock };

export type RichTextBlock =
  | { blockType: "Code"; language?: string | null; code?: string | null }
  | { blockType: "callout"; style: "note" | "tip" | "warning"; text: string }
  | { blockType: "distroList"; distros: RichTextRelation<{ slug: string }>[] };
