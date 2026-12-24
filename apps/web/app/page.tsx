import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { DistroCatalog } from "@/components/distro-catalog";
import { DistroFetch } from "@/components/distro-fetch";
import { GamersRatingMini } from "@/components/gamers-rating-mini";
import { PopularComparisons } from "@/components/popular-comparisons";
import Search from "@/components/search";
import { buttonVariants } from "@/components/ui/button-variants";
import { getDistroOfTheDay, parseSort, parseView, type CatalogState } from "@/lib/catalog";
import { getAllDistros } from "@/lib/distros";
import { parseFilterIds } from "@/lib/filters";
import { cn } from "@/lib/utils";

// Search, filters and views live in the query string, so they all point here.
export const metadata: Metadata = {
  alternates: { canonical: "https://distrodb.xyz" },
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
  const distros = await getAllDistros();
  const featured = getDistroOfTheDay(distros);

  return (
    <main>
      <section className="bg-primary text-primary-foreground px-4">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 py-8 md:py-10 lg:grid-cols-[minmax(0,1fr)_27rem]">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-balance md:text-5xl">
              Find your Linux distribution
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-pretty">
              Filter {distros.length} distros by use case, base, desktop and release model, then
              compare any two.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
              <div className="bg-background text-foreground outline-background flex-1 outline-offset-2 focus-within:outline-2">
                <Search />
              </div>
              <Link
                href="/wizard"
                className={cn(
                  buttonVariants(),
                  "bg-background text-primary focus-visible:outline-background [a]:hover:bg-background/85 h-11 px-4 text-sm focus-visible:outline-2 focus-visible:outline-offset-2"
                )}
              >
                Not sure? Take the quiz
              </Link>
            </div>
          </div>
          {featured && <DistroFetch distro={featured} className="hidden lg:block" />}
        </div>
      </section>

      <div className="px-4 pt-10">
        <div className="mx-auto w-full max-w-7xl">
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
