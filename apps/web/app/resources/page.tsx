import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PageBody, PageWithIndex } from "@/components/page-body";
import { PageHeader } from "@/components/page-header";
import { Count, Section } from "@/components/section";
import { getResourcesByCategory, type Resource } from "@/lib/resources";

export const metadata: Metadata = {
  title: "Linux Resources - Best Tools, Wikis & Communities for Linux Users",
  description:
    "The ultimate Linux resource hub: Arch Wiki, distro choosers, learning sites, news, and communities. Everything you need to learn Linux and find the right distribution.",
  keywords: [
    "linux resources",
    "how to learn linux",
    "best linux resources",
    "arch wiki",
    "linux training",
    "linux community",
    "distro chooser",
    "linux tools",
    "linux for beginners",
  ],
  alternates: { canonical: "https://distrodb.xyz/resources" },
  openGraph: {
    type: "website",
    url: "https://distrodb.xyz/resources",
    title: "Linux Resources - Best Tools, Wikis & Communities | DistroDB",
    description:
      "The ultimate Linux resource hub: Arch Wiki, distro choosers, learning sites, news, and communities. Everything you need to learn Linux and find the right distribution.",
    siteName: "DistroDB",
  },
  robots: { index: true, follow: true },
};

export default function ResourcesPage() {
  const groups = getResourcesByCategory();

  return (
    <main>
      <PageHeader
        title="The best Linux resources"
        description="Tools, wikis and communities for every Linux user, from distro choosers and beginner-friendly forums to the Arch Wiki."
      />

      <PageBody>
        <PageWithIndex
          items={groups.map(({ category, categoryLabel, entries }) => ({
            id: category,
            label: categoryLabel,
            count: entries.length,
          }))}
        >
          {groups.map(({ category, categoryLabel, entries }) => (
            <Section
              key={category}
              id={category}
              title={
                <>
                  {categoryLabel} <Count value={entries.length} />
                </>
              }
            >
              <ul className="-mt-4">
                {entries.map((resource) => (
                  <ResourceRow key={resource.url} resource={resource} />
                ))}
              </ul>
            </Section>
          ))}

          <p className="text-muted-foreground text-xs leading-relaxed">
            Missing a resource?{" "}
            <Link href="/contact" className="text-foreground underline underline-offset-4">
              Let us know
            </Link>{" "}
            or{" "}
            <a
              href="https://github.com/NSWEB-OU/distrodb"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline underline-offset-4"
            >
              open an issue or PR on GitHub
            </a>
            .
          </p>
        </PageWithIndex>
      </PageBody>
    </main>
  );
}

function ResourceRow({ resource }: { resource: Resource }) {
  const { name, url, description, internal, recommended } = resource;
  const source = internal ? "On DistroDB" : new URL(url).hostname.replace(/^www\./, "");

  return (
    <li className="border-border hover:bg-muted/50 relative grid gap-x-6 gap-y-1 border-b py-3 transition-colors md:grid-cols-[16rem_minmax(0,1fr)_6rem]">
      <div className="min-w-0">
        <Link
          href={url}
          {...(!internal && { target: "_blank", rel: "noopener noreferrer" })}
          className="hover:text-primary focus-visible:after:ring-ring/50 inline-flex items-center gap-1 text-sm font-medium transition-colors outline-none after:absolute after:inset-0 focus-visible:after:ring-1"
        >
          {name}
          {!internal && <HugeiconsIcon icon={ArrowUpRight01Icon} size="0.75rem" />}
        </Link>
        <p className="text-muted-foreground truncate text-xs">{source}</p>
      </div>
      <p className="text-foreground/80 max-w-[75ch] text-xs leading-relaxed text-pretty">
        {description}
      </p>
      {recommended && <p className="text-primary text-xs md:text-right">Recommended</p>}
    </li>
  );
}
