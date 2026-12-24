import type { Metadata } from "next";
import {
  ChartIcon,
  ComputerIcon,
  DatabaseIcon,
  FilterIcon,
  Flag01Icon,
  GithubIcon,
  GlobalIcon,
  Idea01Icon,
  PuzzleIcon,
  RocketIcon,
  Shield01Icon,
  SourceCodeIcon,
  StarIcon,
  Target01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { RoadmapIcon, RoadmapStatus } from "@distrodb/types";
import { BreakdownCard } from "@/components/breakdown-card";
import { PageBody } from "@/components/page-body";
import { BAND_BUTTON, PageHeader } from "@/components/page-header";
import { RowList } from "@/components/row-list";
import { Count, Section } from "@/components/section";
import { getRoadmapItems } from "@/lib/roadmap";

export const metadata: Metadata = {
  title: "Roadmap",
  description:
    "See what's planned for DistroDB - from database improvements and DistroSea integration to an expanded distro catalog and a full rating system.",
  alternates: { canonical: "https://distrodb.xyz/roadmap" },
  openGraph: {
    type: "website",
    url: "https://distrodb.xyz/roadmap",
    title: "Roadmap | DistroDB",
    description:
      "See what's planned for DistroDB - from database improvements and DistroSea integration to an expanded distro catalog and a full rating system.",
    siteName: "DistroDB",
  },
  robots: { index: true, follow: true },
};

const iconMap: Record<RoadmapIcon, IconSvgElement> = {
  database: DatabaseIcon,
  computer: ComputerIcon,
  filter: FilterIcon,
  "source-code": SourceCodeIcon,
  star: StarIcon,
  rocket: RocketIcon,
  idea: Idea01Icon,
  chart: ChartIcon,
  shield: Shield01Icon,
  global: GlobalIcon,
  target: Target01Icon,
  flag: Flag01Icon,
  puzzle: PuzzleIcon,
};

/** In page order: what is being worked on first, what is finished last. */
const STATUSES: { status: RoadmapStatus; label: string; marker: string }[] = [
  { status: "in-progress", label: "In progress", marker: "bg-primary" },
  { status: "upcoming", label: "Upcoming", marker: "bg-foreground/60" },
  { status: "planned", label: "Planned", marker: "bg-foreground/25" },
  { status: "done", label: "Completed", marker: "bg-emerald-500" },
];

export default async function RoadmapPage() {
  const items = await getRoadmapItems();
  const groups = STATUSES.map((group) => ({
    ...group,
    items: items.filter((item) => item.status === group.status),
  })).filter((group) => group.items.length > 0);

  return (
    <main>
      <PageHeader
        title="Roadmap"
        description="What we're building, what's done, and what's coming next. DistroDB ships updates on a weekly cycle, and priorities may shift between cycles."
        aside={
          groups.length > 0 && (
            <BreakdownCard
              id="progress"
              title="Progress"
              note={`${items.length} items`}
              rows={groups.map(({ label, marker, items }) => ({
                label,
                marker,
                value: items.length,
                display: String(items.length),
              }))}
            />
          )
        }
      >
        <a
          href="https://github.com/NSWEB-OU/distrodb"
          target="_blank"
          rel="noopener noreferrer"
          className={BAND_BUTTON}
        >
          <HugeiconsIcon icon={GithubIcon} />
          Suggest an idea
        </a>
      </PageHeader>

      <PageBody>
        <div className="flex flex-col gap-10">
          {groups.map(({ status, label, marker, items }) => (
            <Section
              key={status}
              id={status}
              title={
                <>
                  <span aria-hidden className={`mr-2 inline-block size-2 ${marker}`} />
                  {label} <Count value={items.length} />
                </>
              }
            >
              <RowList
                rows={items.map((item) => ({
                  icon: iconMap[item.icon],
                  title: item.title,
                  description: item.description,
                  note: item.quarter,
                }))}
              />
            </Section>
          ))}
        </div>
      </PageBody>
    </main>
  );
}
