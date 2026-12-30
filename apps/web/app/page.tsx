import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { DistroCatalog } from "@/components/distro-catalog";
import { DistroFetch } from "@/components/distro-fetch";
import { GamersRatingMini } from "@/components/gamers-rating-mini";
import { HomeLatest, HomeLead } from "@/components/home-blog";
import { PopularComparisons } from "@/components/popular-comparisons";
import Search from "@/components/search";
import type { DistroDetail } from "@/components/types/types";
import { buttonVariants } from "@/components/ui/button-variants";
import { getPostsOrNone } from "@/lib/blog";
import { getDistroOfTheDay, parseSort, parseView, type CatalogState } from "@/lib/catalog";
import { getAllDistros } from "@/lib/distros";
import { parseFilterIds } from "@/lib/filters";
import { cn } from "@/lib/utils";

const HOME_DESCRIPTION =
  "Guides, reviews and news about Linux distributions, plus a catalog to filter and compare them.";

// Search, filters and views live in the query string, so they all point here.
export const metadata: Metadata = {
  title: { absolute: "DistroDB - Linux distributions, guides and news" },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: "https://distrodb.xyz",
    types: { "application/rss+xml": "https://distrodb.xyz/blog/rss.xml" },
  },
  openGraph: {
    title: "DistroDB - Linux distributions, guides and news",
    description: HOME_DESCRIPTION,
  },
};

type SearchParams = Record<string, string | string[] | undefined>;

function parseState(params: SearchParams): CatalogState {
  const first = (key: string) => [params[key]].flat()[0];
  return {
    query: first("q")?.trim() ?? "",
    tags: parseFilterIds([params.tag ?? []].flat()),
    sort: parseSort(first("sort")),
    view: parseView(first("view")),
    showAll: first("show") === "all",
  };
}

export default async function Home({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const state = parseState(await searchParams);
  const [distros, posts] = await Promise.all([getAllDistros(), getPostsOrNone()]);
  const featured = getDistroOfTheDay(distros);
  const [lead, ...rest] = posts;

  return (
    <main>
      {lead ? (
        <>
          <HomeLead post={lead} />
          <div className="px-4 pt-10">
            <div className="mx-auto w-full max-w-7xl">
              <HomeLatest posts={rest} />
            </div>
          </div>
        </>
      ) : (
        <FinderBand distroCount={distros.length} featured={featured} />
      )}

      <div className={cn("px-4", lead ? "pt-12" : "pt-10")}>
        <div className="mx-auto w-full max-w-7xl">
          {lead && (
            <FinderIntro distroCount={distros.length} featured={featured} className="mb-10" />
          )}

          <DistroCatalog distros={distros} state={state} />

          <div className="mt-12 flex flex-col gap-4 md:flex-row md:*:flex-1">
            <Suspense fallback={null}>
              <GamersRatingMini />
            </Suspense>
            <PopularComparisons />
          </div>
        </div>
      </div>
    </main>
  );
}

function FinderBand({
  distroCount,
  featured,
}: {
  distroCount: number;
  featured: DistroDetail | undefined;
}) {
  return (
    <section className="bg-primary text-primary-foreground px-4">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 py-8 md:py-10 lg:grid-cols-[minmax(0,1fr)_27rem]">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-balance md:text-5xl">
            Find your Linux distribution
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-pretty">
            Filter {distroCount} distros by use case, base, desktop and release model, then compare
            any two.
          </p>
          <FinderActions tone="band" />
        </div>
        {featured && <DistroFetch distro={featured} className="hidden lg:block" />}
      </div>
    </section>
  );
}

function FinderIntro({
  distroCount,
  featured,
  className,
}: {
  distroCount: number;
  featured: DistroDetail | undefined;
  className?: string;
}) {
  return (
    <section
      aria-labelledby="find-distro"
      className={cn("grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_27rem]", className)}
    >
      <div>
        <h2
          id="find-distro"
          className="text-2xl font-extrabold tracking-tight text-balance md:text-3xl"
        >
          Find a Linux distribution
        </h2>
        <p className="text-muted-foreground mt-3 max-w-xl text-sm leading-relaxed text-pretty">
          Filter {distroCount} distros by use case, base, desktop and release model, then compare
          any two.
        </p>
        <FinderActions tone="page" />
      </div>
      {featured && (
        <DistroFetch distro={featured} className="border-border hidden border lg:block" />
      )}
    </section>
  );
}

function FinderActions({ tone }: { tone: "band" | "page" }) {
  return (
    <div className="mt-6 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
      <div
        className={cn(
          "flex-1",
          tone === "band" &&
            "bg-background text-foreground outline-background outline-offset-2 focus-within:outline-2"
        )}
      >
        <Suspense fallback={null}>
          <Search />
        </Suspense>
      </div>
      <Link
        href="/wizard"
        className={cn(
          buttonVariants(),
          "h-11 px-4 text-sm",
          tone === "band"
            ? "bg-background text-primary focus-visible:outline-background [a]:hover:bg-background/85 focus-visible:outline-2 focus-visible:outline-offset-2"
            : "focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
        )}
      >
        Not sure? Take the quiz
      </Link>
    </div>
  );
}
