import type { Metadata } from "next";
import { GithubIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { PageBody } from "@/components/page-body";
import { BAND_BUTTON, PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { formatReleaseDay } from "@/lib/catalog";
import { getChangelogEntries } from "@/lib/changelog";
import { useMDXComponents as getMDXComponents } from "@/mdx-components";

export const metadata: Metadata = {
  title: "Changelog",
  description:
    "A running log of everything new in DistroDB - feature releases, database updates, and improvements.",
  alternates: { canonical: "https://distrodb.xyz/changelog" },
  openGraph: {
    type: "website",
    url: "https://distrodb.xyz/changelog",
    title: "Changelog | DistroDB",
    description:
      "A running log of everything new in DistroDB - feature releases, database updates, and improvements.",
    siteName: "DistroDB",
  },
  robots: { index: true, follow: true },
};

export default async function ChangelogPage() {
  const entries = await getChangelogEntries();
  const components = getMDXComponents({});

  return (
    <main>
      <PageHeader
        title="Changelog"
        description="Everything new in DistroDB: features, database improvements, and fixes, updated on a weekly cycle."
      >
        <a
          href="https://github.com/NSWEB-OU/distrodb"
          target="_blank"
          rel="noopener noreferrer"
          className={BAND_BUTTON}
        >
          <HugeiconsIcon icon={GithubIcon} />
          Suggest a feature
        </a>
      </PageHeader>

      <PageBody>
        {entries.length === 0 ? (
          <p className="border-border text-muted-foreground border px-4 py-12 text-center text-sm">
            No entries yet.
          </p>
        ) : (
          <div className="flex flex-col gap-10">
            {entries.map((entry) => (
              <article
                key={entry.slug}
                aria-labelledby={entry.slug}
                className="border-border grid gap-x-8 gap-y-4 border-b pb-10 last:border-b-0 last:pb-0 lg:grid-cols-[13rem_minmax(0,1fr)]"
              >
                <div className="text-xs lg:sticky lg:top-4 lg:self-start">
                  <p className="text-primary text-2xl font-extrabold tracking-tight">
                    {entry.version}
                  </p>
                  <time dateTime={entry.date} className="text-muted-foreground mt-1 block">
                    {formatReleaseDay(entry.date)}
                  </time>
                  {entry.tags.length > 0 && (
                    <ul aria-label="Tags" className="mt-3 flex flex-wrap gap-1.5">
                      {entry.tags.map((tag) => (
                        <li key={tag} className="flex">
                          <Badge variant="secondary">{tag}</Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="max-w-[75ch] min-w-0">
                  <h2 id={entry.slug} className="scroll-mt-4 text-xl font-bold tracking-tight">
                    {entry.title}
                  </h2>
                  <div className="mt-5">
                    <MDXRemote source={entry.content} components={components} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </PageBody>
    </main>
  );
}
