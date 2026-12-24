import type { Metadata } from "next";
import Link from "next/link";
import {
  ComputerIcon,
  DatabaseIcon,
  FilterIcon,
  GitCompareIcon,
  GithubIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { BulletList } from "@/components/bullet-list";
import { PageBody, PageColumns } from "@/components/page-body";
import { BAND_BUTTON, BAND_BUTTON_SOLID, PageHeader } from "@/components/page-header";
import { RowList } from "@/components/row-list";
import { Section } from "@/components/section";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description:
    "DistroDB is a modern, open Linux distribution database - a cleaner, faster alternative to DistroWatch with powerful filtering, a distro wizard, and side-by-side comparisons.",
  alternates: { canonical: "https://distrodb.xyz/about" },
  openGraph: {
    type: "website",
    url: "https://distrodb.xyz/about",
    title: "About | DistroDB",
    description:
      "DistroDB is a modern, open Linux distribution database - a cleaner, faster alternative to DistroWatch.",
    siteName: "DistroDB",
  },
  robots: { index: true, follow: true },
};

const features = [
  {
    icon: Search01Icon,
    title: "Powerful search",
    description:
      "Full-text search across distro names, descriptions, and tags - results update instantly as you type.",
  },
  {
    icon: FilterIcon,
    title: "Advanced filters",
    description:
      "Filter by package manager, init system, desktop environment, release model, difficulty level, and more.",
  },
  {
    icon: ComputerIcon,
    title: "Distro Wizard",
    description:
      "Answer 6 questions about your use case and experience level and get personalized distribution recommendations.",
  },
  {
    icon: GitCompareIcon,
    title: "Side-by-side comparison",
    description:
      "Compare any two distributions across all their attributes at a glance with highlighted winners.",
  },
  {
    icon: DatabaseIcon,
    title: "Curated data",
    description:
      "All distro data is managed in Payload CMS and reviewed by maintainers - anyone can submit a new distro or a correction via GitHub Issues.",
  },
];

const STACK = [
  "Next.js 16 (App Router)",
  "TypeScript",
  "Tailwind CSS 4",
  "shadcn/ui",
  "@base-ui/react",
  "Hugeicons",
];

export default function AboutPage() {
  return (
    <main>
      <PageHeader
        title="About DistroDB"
        description="A modern, open alternative to DistroWatch - built for people who care about design, speed, and finding the right Linux distro."
      >
        <a
          href="https://github.com/NSWEB-OU/distrodb"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(BAND_BUTTON_SOLID, "text-primary")}
        >
          <HugeiconsIcon icon={GithubIcon} />
          Contribute on GitHub
        </a>
        <Link href="/contact" className={BAND_BUTTON}>
          Contact us
        </Link>
      </PageHeader>

      <PageBody>
        <PageColumns
          aside={
            <>
              <Section id="stack" title="Built with">
                <BulletList items={STACK} className="gap-2 text-xs" />
              </Section>
              <Section id="maker" title="Built by">
                <p className="text-xs leading-relaxed">
                  <a
                    href="https://nsweb.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    NSWEB OÜ
                  </a>{" "}
                  <span className="text-muted-foreground">(Reg. 17522369)</span>
                </p>
              </Section>
            </>
          }
        >
          <Section id="why" title="Why it exists">
            <div className="text-foreground/80 flex max-w-[75ch] flex-col gap-3 text-sm leading-relaxed text-pretty">
              <p>
                DistroDB was created out of frustration with the dated UX of existing Linux
                distribution indexes. The goal is simple: make it fast and pleasant to discover,
                compare, and choose a Linux distribution - whether you&apos;re a first-time user or
                a seasoned sysadmin.
              </p>
              <p>
                Every distro page aggregates the key facts you actually need - package manager, init
                system, release model, desktop environments, architecture support, and more -
                without the noise. Screenshots are curated to reflect what a real desktop looks
                like, not marketing materials.
              </p>
              <p>
                The project is fully open-source. Contributions to the distro dataset, UI, and
                feature set are welcome.
              </p>
            </div>
          </Section>

          <Section id="features" title="What DistroDB offers">
            <RowList rows={features} />
          </Section>
        </PageColumns>
      </PageBody>
    </main>
  );
}
