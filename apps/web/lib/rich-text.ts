import type { RichTextNode } from "@distrodb/types";

const WORDS_PER_MINUTE = 200;

type HeadingNode = Extract<RichTextNode, { type: "heading" }>;

export type RichTextHeading = { id: string; label: string; node: HeadingNode };

export function getText(node: RichTextNode): string {
  if (node.type === "text") return node.text;
  if (node.type === "linebreak" || node.type === "tab") return " ";
  if (node.type === "block") {
    return node.fields.blockType === "callout" ? node.fields.text : "";
  }
  if (!("children" in node)) return "";
  // Inline nodes continue a word, blocks like list items and table cells don't.
  const inline = node.type === "link" || node.type === "autolink";
  return node.children.map(getText).join("") + (inline ? "" : " ");
}

/** Headings with unique anchors made from their text. */
export function getHeadings(nodes: RichTextNode[]): RichTextHeading[] {
  const used = new Set<string>();
  return nodes.flatMap((node) => {
    if (node.type !== "heading") return [];
    const label = getText(node).trim();
    if (!label) return [];

    const base =
      label
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-|-$/g, "") || "section";
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return [{ id, label, node }];
  });
}

export function getReadingMinutes(nodes: RichTextNode[]): number {
  const words = nodes.map(getText).join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
