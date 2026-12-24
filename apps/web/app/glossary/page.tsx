import type { Metadata } from "next";
import Link from "next/link";
import { PageBody, PageWithIndex } from "@/components/page-body";
import { PageHeader } from "@/components/page-header";
import { Count, Section } from "@/components/section";
import { getAllDistros } from "@/lib/distros";
import { getGlossaryEntriesByCategory } from "@/lib/glossary";

export const metadata: Metadata = {
  title: "Glossary - Linux distro tags explained",
  description:
    "Definitions for every tag used on DistroDB - from atomic updates and immutable systems to source-based packaging and live environments.",
  alternates: { canonical: "https://distrodb.xyz/glossary" },
  openGraph: {
    type: "website",
    url: "https://distrodb.xyz/glossary",
    title: "Glossary | DistroDB",
    description: "Definitions for every tag used across DistroDB Linux distribution entries.",
    siteName: "DistroDB",
  },
  robots: { index: true, follow: true },
};

type DistroLink = { name: string; slug: string };

export default async function GlossaryPage() {
  const groups = getGlossaryEntriesByCategory().filter((group) => group.entries.length > 0);

  const distrosByTag = new Map<string, DistroLink[]>();
  for (const { name, slug, tags } of await getAllDistros()) {
    for (const tag of new Set(tags)) {
      distrosByTag.set(tag, [...(distrosByTag.get(tag) ?? []), { name, slug }]);
    }
  }

  // Term ids are glossary keys, which GlossaryBadge links to, so categories get a prefix.
  const categoryId = (category: string) => `category-${category}`;

  return (
    <main>
      <PageHeader
        title="Glossary"
        description="Plain-English explanations of the tags, init systems, package managers, display servers, desktop environments and release models used across DistroDB."
      />

      <PageBody>
        <PageWithIndex
          items={groups.map(({ category, categoryLabel, entries }) => ({
            id: categoryId(category),
            label: categoryLabel,
            count: entries.length,
            children: entries.map(({ tag, label }) => ({ id: tag, label })),
          }))}
        >
          {groups.map(({ category, categoryLabel, entries }) => (
            <Section
              key={category}
              id={categoryId(category)}
              title={
                <>
                  {categoryLabel} <Count value={entries.length} />
                </>
              }
            >
              <dl className="-mt-4">
                {entries.map(({ tag, label, description }) => (
                  <div
                    key={tag}
                    id={tag}
                    className="border-border target:bg-primary/10 grid scroll-mt-4 gap-x-6 gap-y-1 border-b py-4 md:grid-cols-[12rem_minmax(0,1fr)]"
                  >
                    <dt className="text-sm font-medium">{label}</dt>
                    <dd className="min-w-0">
                      <p className="text-foreground/80 max-w-[75ch] text-sm leading-relaxed text-pretty">
                        {description}
                      </p>
                      <UsedBy distros={distrosByTag.get(tag) ?? []} />
                    </dd>
                  </div>
                ))}
              </dl>
            </Section>
          ))}
        </PageWithIndex>
      </PageBody>
    </main>
  );
}

/** Collapsed, since some tags are on dozens of distros. */
function UsedBy({ distros }: { distros: DistroLink[] }) {
  if (distros.length === 0) return null;

  return (
    <details className="mt-2 text-xs">
      <summary className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 w-fit cursor-pointer transition-colors outline-none focus-visible:ring-1">
        Used by {distros.length} {distros.length === 1 ? "distro" : "distros"}
      </summary>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
        {distros.map(({ name, slug }) => (
          <li key={slug}>
            <Link
              href={`/distros/${slug}`}
              className="hover:text-primary underline underline-offset-4 transition-colors"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
