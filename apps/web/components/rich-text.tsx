import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { DistroDetail, RichTextBlock, RichTextNode } from "@distrodb/types";
import { DistroTable } from "@/components/distro-table";
import { getHeadings } from "@/lib/rich-text";
import { cn } from "@/lib/utils";

// Lexical's text format bitmask.
const BOLD = 1;
const ITALIC = 2;
const STRIKETHROUGH = 4;
const UNDERLINE = 8;
const CODE = 16;

/** Text keeps a readable measure, while tables and code can use the whole column. */
const MEASURE = "max-w-[75ch]";

const HEADING_STYLES = {
  h2: "mt-6 text-xl font-bold tracking-tight",
  h3: "mt-3 text-base font-bold",
  h4: "mt-1 text-sm font-bold",
};

const CALLOUT_STYLES = {
  note: { label: "Note", border: "border-foreground/40", text: "text-foreground" },
  tip: { label: "Tip", border: "border-primary", text: "text-primary" },
  warning: { label: "Warning", border: "border-destructive", text: "text-destructive" },
};

type Context = {
  headingIds: Map<RichTextNode, string>;
  distros: DistroDetail[];
};

type RichTextProps = {
  nodes: RichTextNode[];
  /** All distros, for the distro lists inside the text. */
  distros: DistroDetail[];
};

/** Renders the content of a post, see apps/cms/src/editor/post-editor.ts for what it can hold. */
export function RichText({ nodes, distros }: RichTextProps) {
  const headingIds = new Map<RichTextNode, string>(
    getHeadings(nodes).map(({ node, id }) => [node, id])
  );
  return (
    <div className="text-foreground/85 flex min-w-0 flex-col gap-5 text-sm leading-relaxed">
      {renderNodes(nodes, { headingIds, distros })}
    </div>
  );
}

function renderNodes(nodes: RichTextNode[], context: Context): ReactNode {
  return nodes.map((node, index) => <Fragment key={index}>{renderNode(node, context)}</Fragment>);
}

function renderNode(node: RichTextNode, context: Context): ReactNode {
  switch (node.type) {
    case "text":
      return renderText(node.text, node.format);
    case "linebreak":
      return <br />;
    case "tab":
      return "\t";
    case "horizontalrule":
      return <hr className={cn("border-border my-3", MEASURE)} />;
    case "paragraph":
      // Blank lines in the editor.
      if (node.children.length === 0) return null;
      return (
        <p className={cn("text-pretty wrap-break-word", MEASURE)}>
          {renderNodes(node.children, context)}
        </p>
      );
    case "heading": {
      const Tag = node.tag;
      return (
        <Tag
          id={context.headingIds.get(node)}
          className={cn(
            "text-foreground scroll-mt-4 text-balance first:mt-0",
            HEADING_STYLES[node.tag],
            MEASURE
          )}
        >
          {renderNodes(node.children, context)}
        </Tag>
      );
    }
    case "quote":
      return (
        <blockquote className={cn("border-primary border-l-2 pl-4 italic", MEASURE)}>
          {renderNodes(node.children, context)}
        </blockquote>
      );
    case "list": {
      const Tag = node.listType === "number" ? "ol" : "ul";
      return (
        <Tag
          className={cn(
            "marker:text-primary flex flex-col gap-2",
            node.listType === "number" && "list-decimal pl-7",
            node.listType === "bullet" && "list-[square] pl-5",
            MEASURE
          )}
        >
          {renderNodes(node.children, context)}
        </Tag>
      );
    }
    case "listitem": {
      // Lexical puts a nested list into an item of its own.
      const nested = node.children[0]?.type === "list";
      if (node.checked === undefined || nested) {
        return (
          <li className={cn("wrap-break-word", nested && "list-none")}>
            {renderNodes(node.children, context)}
          </li>
        );
      }
      return (
        <li className="flex gap-3">
          <input
            type="checkbox"
            checked={node.checked}
            disabled
            aria-label={node.checked ? "Done" : "Not done"}
            className="accent-primary mt-[calc(0.5lh-0.4375rem)] size-3.5 shrink-0"
          />
          <span className="min-w-0">{renderNodes(node.children, context)}</span>
        </li>
      );
    }
    case "link":
    case "autolink": {
      const href = getHref(node.fields);
      const children = renderNodes(node.children, context);
      if (!href) return children;

      const className =
        "text-foreground hover:text-primary underline underline-offset-4 transition-colors";
      const newTab = node.fields.newTab || href.startsWith("http");
      return (
        <Link
          href={href}
          className={className}
          {...(newTab && { target: "_blank", rel: "noopener noreferrer" })}
        >
          {children}
        </Link>
      );
    }
    case "upload": {
      const media = node.value;
      if (!media || typeof media !== "object" || !media.url || !media.width || !media.height) {
        return null;
      }
      return (
        <figure className={MEASURE}>
          <Image
            src={media.url}
            alt={media.alt ?? ""}
            width={media.width}
            height={media.height}
            sizes="(max-width: 768px) 100vw, 768px"
            className="border-border h-auto max-w-full border"
          />
          {node.fields?.caption && (
            <figcaption className="text-muted-foreground mt-2 text-xs">
              {node.fields.caption}
            </figcaption>
          )}
        </figure>
      );
    }
    case "table":
      return (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Table">
          <table className="border-border border text-xs">
            <tbody>{renderNodes(node.children, context)}</tbody>
          </table>
        </div>
      );
    case "tablerow":
      return <tr className="border-border border-b">{renderNodes(node.children, context)}</tr>;
    case "tablecell": {
      const Tag = node.headerState ? "th" : "td";
      return (
        <Tag
          scope={node.headerState ? (node.headerState & 1 ? "col" : "row") : undefined}
          colSpan={node.colSpan}
          rowSpan={node.rowSpan}
          className={cn(
            "border-border border-r px-3 py-2 text-left align-top",
            node.headerState > 0 && "bg-secondary text-foreground font-medium"
          )}
        >
          {renderNodes(node.children, context)}
        </Tag>
      );
    }
    case "block":
      return renderBlock(node.fields, context);
    default:
      return null;
  }
}

function renderText(text: string, format: number): ReactNode {
  let content: ReactNode = text;
  if (format & CODE) {
    content = <code className="bg-secondary px-1.5 py-0.5 text-xs">{content}</code>;
  }
  if (format & BOLD) content = <strong className="text-foreground font-bold">{content}</strong>;
  if (format & ITALIC) content = <em>{content}</em>;
  if (format & UNDERLINE) content = <u className="underline-offset-4">{content}</u>;
  if (format & STRIKETHROUGH) content = <s>{content}</s>;
  return content;
}

function getHref(
  fields: Extract<RichTextNode, { type: "link" | "autolink" }>["fields"]
): string | undefined {
  if (fields.linkType !== "internal") return fields.url || undefined;
  const doc = fields.doc?.value;
  if (!doc || typeof doc !== "object" || !doc.slug) return undefined;
  return fields.doc?.relationTo === "distros" ? `/distros/${doc.slug}` : `/blog/${doc.slug}`;
}

function renderBlock(block: RichTextBlock, { distros }: Context): ReactNode {
  switch (block.blockType) {
    case "Code":
      return (
        <pre
          tabIndex={0}
          className="border-border bg-card focus-visible:ring-ring/50 overflow-x-auto border p-4 text-xs leading-relaxed outline-none focus-visible:ring-1"
        >
          <code>{block.code}</code>
        </pre>
      );
    case "callout": {
      const { label, border, text } = CALLOUT_STYLES[block.style];
      return (
        <aside className={cn("bg-card border-l-2 px-4 py-3", border, MEASURE)}>
          <p className={cn("text-xs font-bold", text)}>{label}</p>
          <p className="mt-1 whitespace-pre-line">{block.text}</p>
        </aside>
      );
    }
    case "distroList": {
      const listed = block.distros.flatMap((item) => {
        const slug = item && typeof item === "object" ? item.slug : undefined;
        return distros.find((distro) => distro.slug === slug) ?? [];
      });
      return listed.length > 0 ? <DistroTable distros={listed} /> : null;
    }
    default:
      return null;
  }
}
