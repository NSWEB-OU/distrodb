import { BreakdownCard } from "@/components/breakdown-card";
import { FAMILY_LABELS, FAMILY_STYLES } from "@/lib/families";
import { getFamilyShares, type GamersRating } from "@/lib/steam-survey";

/** The gamers rating summed up by distro family, for the header of the popularity page. */
export function GamersFamilies({ rating }: { rating: GamersRating }) {
  const { families, unlisted } = getFamilyShares(rating.distros);
  const rows = [
    ...families.map(({ family, share }) => ({
      label: FAMILY_LABELS[family],
      value: share,
      marker: FAMILY_STYLES[family].marker,
    })),
    { label: "Not in the rating", value: unlisted, marker: "bg-secondary" },
  ];

  return (
    <BreakdownCard
      id="families"
      title="Gamers by distro family"
      note={rating.month}
      rows={rows.map((row) => ({ ...row, display: `${row.value.toFixed(1)}%` }))}
    />
  );
}
