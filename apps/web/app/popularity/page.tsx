import type { Metadata } from "next";
import { BulletList } from "@/components/bullet-list";
import { GamersFamilies } from "@/components/gamers-families";
import { GamersRatingTable } from "@/components/gamers-rating";
import { PageBody, PageColumns } from "@/components/page-body";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";
import { getAllDistros } from "@/lib/distros";
import { getGamersRating, SURVEY_URL } from "@/lib/steam-survey";

export const metadata: Metadata = {
  title: "Linux Distro Popularity - Which Distros Gamers Actually Use",
  description:
    "Real distro popularity based on measured data, not page hits. See which Linux distributions gamers use, sourced from the Steam Hardware Survey and updated monthly.",
  keywords: [
    "linux distro popularity",
    "most popular linux distro",
    "linux gaming distro",
    "steam linux distro share",
    "distro usage statistics",
    "steamos cachyos arch usage",
  ],
  alternates: { canonical: "https://distrodb.xyz/popularity" },
  openGraph: {
    type: "website",
    url: "https://distrodb.xyz/popularity",
    title: "Linux Distro Popularity - Which Distros Gamers Actually Use | DistroDB",
    description:
      "Real distro popularity based on measured data, not page hits. Sourced from the Steam Hardware Survey, updated monthly.",
    siteName: "DistroDB",
  },
  robots: { index: true, follow: true },
};

const NOTES = [
  "Shares are of Steam users on Linux, not of everyone who runs Linux.",
  "Versions and editions of the same distro are added up.",
  "Change is in percentage points since the previous month.",
  "New means the distro wasn't listed last month. It may have had users before, but too few to be shown.",
  "Steam only lists the most common systems, so smaller distros are missing. Runtimes such as Flatpak don't say which distro they run on and are left out.",
];

export default async function PopularityPage() {
  const [rating, distros] = await Promise.all([getGamersRating(), getAllDistros()]);

  return (
    <main>
      <PageHeader
        title="Distro popularity"
        description="Measured, real-world data instead of page hits. Each rating is a signal for one audience, not overall market share."
        aside={rating && <GamersFamilies rating={rating} />}
      />

      <PageBody>
        {rating ? (
          <PageColumns
            aside={
              <Section id="notes" title="How to read it">
                <BulletList items={NOTES} className="text-foreground/80 text-xs" />
              </Section>
            }
          >
            <GamersRatingTable rating={rating} distros={distros} />
          </PageColumns>
        ) : (
          <p className="border-border text-muted-foreground border px-4 py-12 text-center text-sm">
            The Steam survey can&apos;t be loaded right now. Try again later or{" "}
            <a
              href={SURVEY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline underline-offset-2"
            >
              see it on Steam
            </a>
            .
          </p>
        )}
      </PageBody>
    </main>
  );
}
