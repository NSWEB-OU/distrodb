import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { Download04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { DifficultyLevel, DistroDetail } from "@/components/types/types";
import { BulletList } from "@/components/bullet-list";
import { DistroGallery } from "@/components/distro-gallery";
import { DistroLogo } from "@/components/distro-logo";
import { GlossaryBadge } from "@/components/glossary-badge";
import { GlossaryTerms } from "@/components/glossary-terms";
import { PageBody } from "@/components/page-body";
import { BAND_BUTTON, BAND_BUTTON_SOLID, BAND_FOCUS } from "@/components/page-header";
import { Count, Section } from "@/components/section";
import { formatReleaseDay, formatReleaseModel, formatVersion } from "@/lib/catalog";
import { DIFFICULTY_LABELS } from "@/lib/difficulty";
import { getDistroBySlug, getAllVsSlugs } from "@/lib/distros";
import { FAMILY_STYLES, getDistroFamily } from "@/lib/families";
import { cn, toAbsoluteUrl } from "@/lib/utils";

const BASE_URL = "https://distrodb.xyz";

function parseSlugs(slugs: string): [string, string] | null {
  const match = slugs.match(/^(.+)-vs-(.+)$/);
  if (!match) return null;
  return [match[1], match[2]];
}

export async function generateStaticParams() {
  return await getAllVsSlugs();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slugs: string }>;
}): Promise<Metadata> {
  const { slugs } = await params;
  const parsed = parseSlugs(slugs);
  if (!parsed) return {};

  const [slugA, slugB] = parsed;
  const [a, b] = await Promise.all([getDistroBySlug(slugA), getDistroBySlug(slugB)]);
  if (!a || !b) return {};

  const title = `${a.name} vs ${b.name} - Linux Distro Comparison`;
  const description = `Side-by-side comparison of ${a.name} and ${b.name}. Compare package managers, init systems, release models, desktop environments, architecture support and more.`;
  const url = `${BASE_URL}/vs/${slugs}`;
  const image = toAbsoluteUrl(BASE_URL, a.img) ?? `${BASE_URL}/og-default.png`;

  return {
    title,
    description,
    alternates: { canonical: url },
    keywords: [
      `${a.name} vs ${b.name}`,
      `${a.name} compared to ${b.name}`,
      `${b.name} vs ${a.name}`,
      a.name,
      b.name,
      "Linux comparison",
      "Linux distro comparison",
      a.packageManager,
      b.packageManager,
      ...a.tags,
      ...b.tags,
    ],
    openGraph: {
      type: "article",
      url,
      title,
      description,
      siteName: "DistroDB",
      images: [{ url: image, width: 1200, height: 675, alt: `${a.name} vs ${b.name}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
  };
}

function VsJsonLd({ a, b, url }: { a: DistroDetail; b: DistroDetail; url: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url,
    name: `${a.name} vs ${b.name} - Linux Distro Comparison`,
    description: `Side-by-side comparison of ${a.name} and ${b.name} Linux distributions.`,
    publisher: { "@type": "Organization", name: "DistroDB", url: BASE_URL },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          item: {
            "@type": "SoftwareApplication",
            name: a.name,
            applicationCategory: "OperatingSystem",
            url: a.website,
            softwareVersion: a.latestVersion,
          },
        },
        {
          "@type": "ListItem",
          position: 2,
          item: {
            "@type": "SoftwareApplication",
            name: b.name,
            applicationCategory: "OperatingSystem",
            url: b.website,
            softwareVersion: b.latestVersion,
          },
        },
      ],
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

const DIFFICULTY_ORDER: DifficultyLevel[] = ["beginner", "intermediate", "advanced"];

type SpecRow = {
  label: string;
  render: (distro: DistroDetail) => ReactNode;
  /** What makes two values the same. */
  value: (distro: DistroDetail) => string;
  /** The higher score is highlighted. Leave out when neither value is better. */
  score?: (distro: DistroDetail) => number | null;
};

const ROWS: SpecRow[] = [
  {
    label: "Base",
    render: (d) => d.base || "Independent",
    value: (d) => d.base || "Independent",
  },
  {
    label: "Release",
    render: (d) => (
      <GlossaryBadge label={formatReleaseModel(d.releaseModel)} glossaryKey={d.releaseModel} />
    ),
    value: (d) => d.releaseModel,
  },
  {
    label: "Version",
    render: (d) => formatVersion(d.latestVersion) ?? "—",
    value: (d) => formatVersion(d.latestVersion) ?? "",
  },
  {
    label: "Released",
    render: (d) => formatReleaseDay(d.releaseDate) ?? "—",
    value: (d) => formatReleaseDay(d.releaseDate) ?? "",
    score: (d) => (d.releaseDate ? Date.parse(d.releaseDate) || null : null),
  },
  {
    label: "Level",
    render: (d) => DIFFICULTY_LABELS[d.difficulty] ?? d.difficulty,
    value: (d) => d.difficulty,
    score: (d) => -DIFFICULTY_ORDER.indexOf(d.difficulty),
  },
  {
    label: "Packages",
    render: (d) => <GlossaryTerms value={d.packageManager} />,
    value: (d) => d.packageManager,
  },
  {
    label: "Init",
    render: (d) => <GlossaryTerms value={d.initSystem} />,
    value: (d) => d.initSystem,
  },
  {
    label: "Architectures",
    render: (d) => <GlossaryTerms value={d.architecture} />,
    value: (d) => d.architecture.toSorted().join(),
    score: (d) => d.architecture.length,
  },
  {
    label: "Desktops",
    render: (d) => <GlossaryTerms value={d.desktopEnvironments} />,
    value: (d) => d.desktopEnvironments.toSorted().join(),
    score: (d) => d.desktopEnvironments.length,
  },
];

function isBetter(row: SpecRow, distro: DistroDetail, other: DistroDetail): boolean {
  const [score, otherScore] = [row.score?.(distro) ?? null, row.score?.(other) ?? null];
  return score !== null && otherScore !== null && score > otherScore;
}

/** One half of the header, in the distro's family color. */
function DistroHalf({ distro, className }: { distro: DistroDetail; className?: string }) {
  const family = getDistroFamily(distro);
  const { text: color, tile } = FAMILY_STYLES[family];

  return (
    <div className={cn("flex min-w-0 px-4 py-6 md:py-10", tile, className)}>
      <div className="flex w-full min-w-0 flex-col md:max-w-[37.375rem]">
        <div className="flex items-center gap-4">
          <DistroLogo
            name={distro.name}
            img={distro.img}
            fit={distro.imgFit}
            family={family}
            inverted
            className="size-12 text-xl md:size-16 md:text-3xl"
          />
          <h2 className="min-w-0 text-2xl font-extrabold tracking-tight text-balance wrap-break-word md:text-4xl">
            <Link
              href={`/distros/${distro.slug}`}
              className={cn("underline-offset-4 hover:underline", BAND_FOCUS)}
            >
              {distro.name}
            </Link>
          </h2>
        </div>
        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-pretty">
          {distro.description}
        </p>
        <div className="mt-5 flex flex-wrap gap-2 md:mt-auto md:pt-6">
          <Link href={`/distros/${distro.slug}`} className={cn(BAND_BUTTON_SOLID, color)}>
            Full review
          </Link>
          <a
            href={distro.download}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Download ${distro.name}`}
            className={BAND_BUTTON}
          >
            <HugeiconsIcon icon={Download04Icon} />
            Download
          </a>
        </div>
      </div>
    </div>
  );
}

export default async function VsPage({ params }: { params: Promise<{ slugs: string }> }) {
  const { slugs } = await params;
  const parsed = parseSlugs(slugs);
  if (!parsed) notFound();

  const [slugA, slugB] = parsed;
  const [a, b] = await Promise.all([getDistroBySlug(slugA), getDistroBySlug(slugB)]);
  if (!a || !b) notFound();

  const url = `${BASE_URL}/vs/${slugs}`;
  const title = `${a.name} vs ${b.name}`;
  const distros = [a, b];

  return (
    <main>
      <VsJsonLd a={a} b={b} url={url} />

      <div className="px-4 pt-1 pb-4">
        <nav aria-label="Breadcrumb" className="mx-auto w-full max-w-7xl text-xs">
          <ol className="flex items-center gap-2">
            <li>
              <Link
                href="/"
                className="text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
              >
                All distros
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="min-w-0">
              <h1 className="truncate">{title}</h1>
            </li>
          </ol>
        </nav>
      </div>

      {/* The gap keeps two distros of the same family apart. */}
      <div className="grid gap-1 md:grid-cols-2">
        <DistroHalf distro={a} className="md:justify-end md:pr-10" />
        <DistroHalf distro={b} className="md:pl-10" />
      </div>

      <PageBody>
        <div className="flex flex-col gap-10">
          {/* A lone screenshot would compare nothing and leave half the row empty. */}
          {distros.every((distro) => distro.screenshots.length > 0) && (
            <div className="grid gap-10 md:grid-cols-2">
              {distros.map((distro) => (
                <Section
                  key={distro.slug}
                  id={`${distro.slug}-screenshots`}
                  title={
                    <>
                      {distro.name} screenshots <Count value={distro.screenshots.length} />
                    </>
                  }
                >
                  <DistroGallery screenshots={distro.screenshots} name={distro.name} coverOnly />
                </Section>
              ))}
            </div>
          )}

          <section aria-labelledby="specs">
            <h2 id="specs" className="pb-2 text-sm font-bold">
              Specs
            </h2>
            <table className="w-full table-fixed text-xs">
              <thead className="border-border border-b">
                <tr>
                  <th scope="col" className="hidden w-32 md:table-cell">
                    <span className="sr-only">Spec</span>
                  </th>
                  {distros.map((distro) => (
                    <th
                      key={distro.slug}
                      scope="col"
                      className="truncate px-3 py-2 text-left font-medium"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "mr-2 inline-block size-2",
                          FAMILY_STYLES[getDistroFamily(distro)].marker
                        )}
                      />
                      {distro.name}
                    </th>
                  ))}
                </tr>
              </thead>
              {ROWS.map((row) => {
                const same = row.value(a) === row.value(b);
                return (
                  <tbody key={row.label} className="border-border border-b">
                    {/* No room for a label column on phones. */}
                    <tr className="md:hidden">
                      <th
                        scope="colgroup"
                        colSpan={2}
                        className="text-muted-foreground px-3 pt-3 text-left font-normal"
                      >
                        {row.label}
                      </th>
                    </tr>
                    <tr className="align-top">
                      <th
                        scope="row"
                        className="text-muted-foreground hidden py-3 pr-4 text-left leading-5 font-normal md:table-cell"
                      >
                        {row.label}
                      </th>
                      {distros.map((distro, index) => {
                        const better = isBetter(row, distro, distros[1 - index]);
                        return (
                          <td
                            key={distro.slug}
                            className={cn(
                              "px-3 py-3 leading-5 wrap-break-word",
                              same && "opacity-60",
                              better && "bg-emerald-500/10 text-emerald-400"
                            )}
                          >
                            {row.render(distro)}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                );
              })}
            </table>
            <p className="text-muted-foreground mt-3 text-xs leading-relaxed">
              Green marks the newer release, the easier level, and the wider choice of architectures
              and desktops. Dimmed rows are the same for both.
            </p>
          </section>

          {distros.some((distro) => distro.highlights.length > 0) && (
            <div className="grid gap-10 md:grid-cols-2">
              {distros.map(
                (distro) =>
                  distro.highlights.length > 0 && (
                    <Section
                      key={distro.slug}
                      id={`${distro.slug}-highlights`}
                      title={`${distro.name} highlights`}
                    >
                      <BulletList
                        items={distro.highlights}
                        marker={FAMILY_STYLES[getDistroFamily(distro)].marker}
                      />
                    </Section>
                  )
              )}
            </div>
          )}
        </div>
      </PageBody>
    </main>
  );
}
