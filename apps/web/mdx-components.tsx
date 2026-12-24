import type { MDXComponents } from "mdx/types";

/** Headings go one level down: the entry's own title is the h2. */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h2: ({ children }) => <h3 className="mt-7 mb-2 text-sm font-bold first:mt-0">{children}</h3>,
    h3: ({ children }) => <h4 className="mt-5 mb-2 text-sm font-medium first:mt-0">{children}</h4>,
    p: ({ children }) => (
      <p className="text-foreground/80 mb-3 text-sm leading-relaxed text-pretty last:mb-0">
        {children}
      </p>
    ),
    strong: ({ children }) => <strong className="text-foreground font-medium">{children}</strong>,
    ul: ({ children }) => (
      <ul className="text-foreground/80 mb-3 flex flex-col gap-2 text-sm leading-relaxed last:mb-0">
        {children}
      </ul>
    ),
    li: ({ children }) => (
      <li className="flex gap-3">
        <span aria-hidden className="bg-primary mt-[calc(0.5lh-0.1875rem)] size-1.5 shrink-0" />
        <span className="min-w-0">{children}</span>
      </li>
    ),
    code: ({ children }) => <code className="bg-secondary px-1.5 py-0.5 text-xs">{children}</code>,
    a: ({ href, children }) => (
      <a
        href={href}
        className="text-foreground hover:text-primary underline underline-offset-4 transition-colors"
        target={href?.startsWith("http") ? "_blank" : undefined}
        rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    ),
    ...components,
  };
}
