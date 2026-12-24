import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import type { DistroDetail } from "./types/types";
import { CompareCheckbox } from "./compare-checkbox";
import { DistroLogo } from "./distro-logo";
import { Trend } from "./trend";
import { FAMILY_STYLES } from "@/lib/families";
import { SURVEY_URL, type GamerDistroShare, type GamersRating } from "@/lib/steam-survey";
import { cn } from "@/lib/utils";

type GamersRatingTableProps = {
  rating: GamersRating;
  distros: DistroDetail[];
};

/** Below `md` the change moves under the share. */
export function GamersRatingTable({ rating, distros }: GamersRatingTableProps) {
  const bySlug = new Map(distros.map((distro) => [distro.slug, distro]));
  const max = rating.distros[0].share;

  return (
    <section aria-labelledby="gamers">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-2">
        <h2 id="gamers" className="text-sm font-bold">
          Most popular among Linux gamers
        </h2>
        <a
          href={SURVEY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 inline-flex items-center gap-1 text-xs transition-colors outline-none focus-visible:ring-1"
        >
          Steam, {rating.month}
          <HugeiconsIcon icon={ArrowUpRight01Icon} size="0.75rem" />
        </a>
      </div>

      <table className="w-full table-fixed text-xs">
        <caption className="sr-only">Linux distributions by share of Steam users on Linux</caption>
        <thead className="text-muted-foreground border-border border-b">
          <tr>
            <th scope="col" className="w-8 py-2 text-left font-normal">
              #
            </th>
            <th scope="col" className="py-2 pr-4 text-left font-normal">
              Distro
            </th>
            <th scope="col" className="w-16 py-2 text-right font-normal">
              Share
            </th>
            <th scope="col" className="hidden w-20 py-2 text-right font-normal md:table-cell">
              Change
            </th>
            <th scope="col" className="w-20 py-2 pl-4 text-center font-normal">
              Compare
            </th>
          </tr>
        </thead>
        <tbody>
          {rating.distros.map((entry) => {
            const distro = entry.slug ? bySlug.get(entry.slug) : undefined;

            return (
              <tr
                key={entry.slug ?? entry.name}
                className="border-border hover:bg-muted/50 has-checked:bg-primary/10 border-b transition-colors"
              >
                <td className="text-muted-foreground tabular-nums">{entry.rank}</td>
                <th scope="row" className="p-0 text-left font-normal">
                  {distro ? (
                    <Link
                      href={`/distros/${distro.slug}`}
                      className="group focus-visible:ring-ring/50 flex items-center gap-3 py-2.5 pr-4 outline-none focus-visible:ring-1"
                    >
                      <DistroShare entry={entry} distro={distro} max={max} />
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3 py-2.5 pr-4">
                      <DistroShare entry={entry} max={max} />
                    </div>
                  )}
                </th>
                <td className="text-right">
                  <span className="block text-sm tabular-nums">{entry.share.toFixed(2)}%</span>
                  <Change entry={entry} className="md:hidden" />
                </td>
                <td className="hidden text-right md:table-cell">
                  <Change entry={entry} />
                </td>
                <td className="p-0 pl-4">
                  {distro && (
                    <div className="flex justify-center">
                      <CompareCheckbox slug={distro.slug} name={distro.name} img={distro.img} />
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

type DistroShareProps = {
  entry: GamerDistroShare;
  distro?: DistroDetail;
  max: number;
};

function DistroShare({ entry, distro, max }: DistroShareProps) {
  return (
    <>
      <DistroLogo name={entry.name} img={distro?.img} fit={distro?.imgFit} family={entry.family} />
      <span className="min-w-0 flex-1">
        <span className="group-hover:text-primary block truncate text-sm font-medium transition-colors">
          {entry.name}
        </span>
        <span aria-hidden className="bg-muted mt-1.5 block h-2">
          <span
            className={cn("block h-full", FAMILY_STYLES[entry.family].marker)}
            style={{ width: `${(entry.share / max) * 100}%` }}
          />
        </span>
      </span>
    </>
  );
}

function Change({ entry, className }: { entry: GamerDistroShare; className?: string }) {
  if (entry.isNew) return <span className={cn("text-primary", className)}>New</span>;
  return <Trend change={entry.change} digits={2} className={className} />;
}
