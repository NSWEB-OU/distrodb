import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { Download04Icon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { DistroDetail } from "@/components/types/types";
import { CompareToggleButton } from "@/components/compare-toggle-button";
import { DistroGallery } from "@/components/distro-gallery";
import { DistroLogo } from "@/components/distro-logo";
import { DistroSpecs } from "@/components/distro-specs";
import { DistroTable } from "@/components/distro-table";
import { BulletList } from "@/components/bullet-list";
import { GlossaryBadge } from "@/components/glossary-badge";
import { BAND_BUTTON, BAND_BUTTON_SOLID, BAND_FOCUS } from "@/components/page-header";
import { LinkList } from "@/components/link-list";
import { PostList } from "@/components/post-list";
import { Count, Section } from "@/components/section";
import { SuggestChangesButton } from "@/components/suggest-changes-button";
import { getPostsOrNone } from "@/lib/blog";
import { withoutLead } from "@/lib/catalog";
import { getAllDistros, getAllSlugs, getDistroBySlug } from "@/lib/distros";
import { FAMILY_LISTS, FAMILY_STYLES, getDistroFamily, getRelatives } from "@/lib/families";
import { GLOSSARY } from "@/lib/glossary";
import { cn, toAbsoluteUrl } from "@/lib/utils";

const BASE_URL = "https://distrodb.xyz";
const DISTROSEA_BASE = "https://distrosea.com/select";

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const distro = await getDistroBySlug(slug);
  if (!distro) return {};

  const title = `${distro.name} Linux - Review, Specs & Download`;
  const description = `${distro.description} Learn about ${distro.name}'s package manager (${distro.packageManager}), release model (${distro.releaseModel}), desktop environments, and more.`;
  const url = `${BASE_URL}/distros/${distro.slug}`;
  const image = toAbsoluteUrl(BASE_URL, distro.img) ?? `${BASE_URL}/og-default.png`;

  return {
    title,
    description,
    alternates: { canonical: url },
    keywords: [
      distro.name,
      "Linux distribution",
      "Linux distro",
      distro.base ? `${distro.base} based` : "independent Linux",
      distro.packageManager,
      ...distro.desktopEnvironments,
      ...distro.tags,
      "Linux review",
      "Linux download",
    ],
    openGraph: {
      type: "article",
      url,
      title,
      description,
      siteName: "DistroDB",
      images: [
        {
          url: image,
          width: 1200,
          height: 675,
          alt: `${distro.name} screenshot`,
        },
      ],
      publishedTime: distro.releaseDate ?? undefined,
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

const RELATIVES_LIMIT = 6;
const POSTS_LIMIT = 3;

function DistroJsonLd({ distro }: { distro: DistroDetail }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: distro.name,
    description: distro.longDescription,
    applicationCategory: "OperatingSystem",
    operatingSystem: distro.name,
    url: distro.website,
    downloadUrl: distro.download,
    softwareVersion: distro.latestVersion,
    datePublished: distro.releaseDate,
    image: toAbsoluteUrl("https://distrodb.xyz", distro.img),
    publisher: {
      "@type": "Organization",
      name: "DistroDB",
      url: "https://distrodb.xyz",
    },
    ...(distro.base ? { isBasedOn: distro.base } : {}),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export default async function DistroPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const distro = await getDistroBySlug(slug);

  if (!distro) notFound();

  const family = getDistroFamily(distro);
  const { text: color, tile, marker } = FAMILY_STYLES[family];
  const relatives = getRelatives(distro, await getAllDistros(), RELATIVES_LIMIT);
  const relativesList = FAMILY_LISTS[family];
  const posts = (await getPostsOrNone())
    .filter((post) => post.relatedDistros.includes(distro.slug))
    .slice(0, POSTS_LIMIT);
  const about = withoutLead(distro.longDescription, distro.description);
  const links = [
    { label: "Official website", href: distro.website },
    { label: "Documentation", href: distro.docs },
  ].filter((link) => link.href);

  return (
    <main>
      <DistroJsonLd distro={distro} />

      <section className={cn("px-4", tile)}>
        <div className="mx-auto grid w-full max-w-7xl items-center gap-8 py-8 md:py-10 lg:grid-cols-[minmax(0,1fr)_27rem] lg:gap-10">
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="text-xs">
              <ol className="flex items-center gap-2">
                <li>
                  <Link
                    href="/"
                    className={cn("underline underline-offset-4 hover:no-underline", BAND_FOCUS)}
                  >
                    All distros
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="truncate">
                  {distro.name}
                </li>
              </ol>
            </nav>

            <div className="mt-6 flex items-center gap-4">
              <DistroLogo
                name={distro.name}
                img={distro.img}
                fit={distro.imgFit}
                family={family}
                inverted
                className="size-14 text-2xl md:size-20 md:text-4xl"
              />
              <h1 className="min-w-0 text-3xl font-extrabold tracking-tight text-balance wrap-break-word md:text-5xl">
                {distro.name}
              </h1>
            </div>

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-pretty">
              {distro.description}
            </p>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <a
                href={distro.download}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(BAND_BUTTON_SOLID, color)}
              >
                <HugeiconsIcon icon={Download04Icon} />
                Download
              </a>
              {distro.distroSea && (
                <a
                  href={`${DISTROSEA_BASE}/${distro.distroSea}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={BAND_BUTTON}
                  title={`Run ${distro.name} in your browser via DistroSea`}
                >
                  <HugeiconsIcon icon={PlayIcon} />
                  Try in browser
                </a>
              )}
              <CompareToggleButton
                slug={distro.slug}
                name={distro.name}
                img={distro.img}
                className={BAND_BUTTON}
              />
            </div>
          </div>

          <DistroSpecs distro={distro} />
        </div>
      </section>

      <div className="px-4 pt-10">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_27rem]">
            <div className="flex min-w-0 flex-col gap-10">
              {distro.screenshots.length > 0 && (
                <Section
                  id="screenshots"
                  title={
                    <>
                      Screenshots <Count value={distro.screenshots.length} />
                    </>
                  }
                >
                  <DistroGallery screenshots={distro.screenshots} name={distro.name} />
                </Section>
              )}

              {distro.highlights.length > 0 && (
                <Section id="highlights" title="Highlights">
                  <BulletList items={distro.highlights} marker={marker} />
                </Section>
              )}

              {about && (
                <Section id="about" title={`About ${distro.name}`}>
                  <p className="text-foreground/80 max-w-[75ch] text-sm leading-relaxed text-pretty whitespace-pre-line">
                    {about}
                  </p>
                </Section>
              )}

              {posts.length > 0 && (
                <Section id="blog" title={`${distro.name} on the blog`}>
                  <PostList posts={posts} heading="h3" />
                </Section>
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-8">
              {distro.desktopEnvironments.length > 0 && (
                <Section
                  id="desktops"
                  title={
                    <>
                      Desktops <Count value={distro.desktopEnvironments.length} />
                    </>
                  }
                >
                  <div className="flex flex-wrap gap-1.5">
                    {distro.desktopEnvironments.map((desktop) => (
                      <GlossaryBadge key={desktop} label={desktop} />
                    ))}
                  </div>
                </Section>
              )}

              {distro.architecture.length > 0 && (
                <Section
                  id="architectures"
                  title={
                    <>
                      Architectures <Count value={distro.architecture.length} />
                    </>
                  }
                >
                  <div className="flex flex-wrap gap-1.5">
                    {distro.architecture.map((arch) => (
                      <GlossaryBadge key={arch} label={arch} />
                    ))}
                  </div>
                </Section>
              )}

              {distro.tags.length > 0 && (
                <Section id="tags" title="Tags">
                  <div className="flex flex-wrap gap-1.5">
                    {distro.tags.map((tag) => (
                      <GlossaryBadge key={tag} label={GLOSSARY[tag]?.label ?? tag} />
                    ))}
                  </div>
                </Section>
              )}

              <Section id="links" title="Links">
                <LinkList links={links} />
                <SuggestChangesButton
                  distroName={distro.name}
                  className="text-muted-foreground -ml-2.5"
                />
              </Section>
            </div>
          </div>

          {relatives.length > 0 && (
            <section aria-labelledby="relatives" className="mt-12">
              <div className="flex items-baseline justify-between gap-4 pb-2">
                <h2 id="relatives" className="text-sm font-bold">
                  {relativesList.title}
                </h2>
                <Link
                  href={relativesList.tag ? `/?tag=${relativesList.tag}` : "/"}
                  className="text-muted-foreground hover:text-foreground shrink-0 text-xs underline underline-offset-4 transition-colors"
                >
                  See all
                </Link>
              </div>
              <DistroTable distros={relatives} />
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
