import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { GameController01Icon } from "@hugeicons/core-free-icons";
import { Trend } from "@/components/trend";
import { FAMILY_STYLES } from "@/lib/families";
import { getGamersRating } from "@/lib/steam-survey";

const TOP_N = 5;

export async function GamersRatingMini() {
  const rating = await getGamersRating();

  if (!rating || rating.distros.length === 0) return null;

  const top = rating.distros.slice(0, TOP_N);
  const max = top[0].share;

  return (
    <section className="border-border hover:border-primary/40 relative flex flex-col gap-3 border p-4 transition-colors">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-sm font-medium">
          <HugeiconsIcon
            icon={GameController01Icon}
            size="0.875rem"
            className="text-muted-foreground"
          />
          <Link href="/popularity" className="outline-none after:absolute after:inset-0">
            Popular with gamers
          </Link>
        </h2>
        <span className="text-muted-foreground text-xs">Steam, {rating.month}</span>
      </div>

      <ol className="flex flex-col gap-1.5">
        {top.map((distro) => (
          <li key={distro.slug ?? distro.name} className="flex items-center gap-2.5">
            <span className="text-muted-foreground w-3 shrink-0 text-right text-xs">
              {distro.rank}
            </span>
            <span className="text-foreground w-24 shrink-0 truncate text-xs font-medium sm:w-32">
              {distro.name}
            </span>
            <div className="bg-muted h-2 flex-1">
              <div
                className={`h-full ${FAMILY_STYLES[distro.family].marker}`}
                style={{ width: `${(distro.share / max) * 100}%` }}
              />
            </div>
            <Trend change={distro.change} digits={1} className="w-10 shrink-0 text-right text-xs" />
            <span className="text-muted-foreground w-11 shrink-0 text-right text-xs">
              {distro.share.toFixed(1)}%
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
