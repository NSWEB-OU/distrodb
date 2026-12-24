import type { Metadata } from "next";
import Link from "next/link";
import {
  Coffee01Icon,
  GithubIcon,
  HandHeart,
  Share08Icon,
  SourceCodeIcon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PageBody, PageColumns } from "@/components/page-body";
import { BAND_BUTTON, BAND_BUTTON_SOLID, PageHeader } from "@/components/page-header";
import { RowList } from "@/components/row-list";
import { Section } from "@/components/section";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Support Us",
  description:
    "DistroDB is free and open-source. Support the project by donating, contributing code or data, starring the repo, or simply spreading the word.",
  alternates: { canonical: "https://distrodb.xyz/support" },
  openGraph: {
    type: "website",
    url: "https://distrodb.xyz/support",
    title: "Support Us | DistroDB",
    description: "DistroDB is free and open-source. Help us keep it running and growing.",
    siteName: "DistroDB",
  },
  robots: { index: true, follow: true },
};

const ways = [
  {
    icon: SourceCodeIcon,
    title: "Contribute code",
    description:
      "Found a bug? Have a feature idea? The codebase is open on GitHub - pull requests are always welcome.",
    ctas: [{ label: "View repository", href: "https://github.com/NSWEB-OU/distrodb" }],
  },
  {
    icon: HandHeart,
    title: "Improve distro data",
    description:
      'Distribution data is managed in our CMS and reviewed by maintainers. Submit a missing distro via GitHub Issues. To fix incorrect info, open an issue or use the "Suggest a change" button on the distro\'s page.',
    ctas: [
      {
        label: "Add a distro",
        href: "https://github.com/NSWEB-OU/distrodb/issues/new?template=new-distro.yml",
      },
      {
        label: "Fix distro data",
        href: "https://github.com/NSWEB-OU/distrodb/issues/new?template=data-correction.yml",
      },
    ],
  },
  {
    icon: StarIcon,
    title: "Star the repo",
    description:
      "Starring the GitHub repository helps others discover the project and motivates continued development.",
    ctas: [{ label: "Star on GitHub", href: "https://github.com/NSWEB-OU/distrodb" }],
  },
  {
    icon: Share08Icon,
    title: "Spread the word",
    description:
      "Share DistroDB with your Linux-curious friends, post it in communities, or mention it in your blog. It helps more than you think.",
    ctas: [],
  },
];

export default function SupportPage() {
  return (
    <main>
      <PageHeader
        title="Support DistroDB"
        description="DistroDB is free and open-source. If it's been useful to you, here are a few ways to help it keep going."
      >
        <a
          href="https://buymeacoffee.com/nsweb"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(BAND_BUTTON_SOLID, "text-primary")}
        >
          <HugeiconsIcon icon={Coffee01Icon} />
          Buy us a coffee
        </a>
        <a
          href="https://github.com/NSWEB-OU/distrodb"
          target="_blank"
          rel="noopener noreferrer"
          className={BAND_BUTTON}
        >
          <HugeiconsIcon icon={GithubIcon} />
          GitHub
        </a>
      </PageHeader>

      <PageBody>
        <PageColumns
          aside={
            <>
              <Section id="donations" title="Where donations go">
                <p className="text-foreground/80 text-xs leading-relaxed">
                  A small donation helps cover hosting, domain, and development time.
                </p>
              </Section>
              <Section id="partners" title="Something else?">
                <p className="text-foreground/80 text-xs leading-relaxed">
                  Have a different way you&apos;d like to contribute or partner with us?{" "}
                  <Link href="/contact" className="text-foreground underline underline-offset-4">
                    Get in touch
                  </Link>
                  .
                </p>
              </Section>
            </>
          }
        >
          <Section id="ways" title="Other ways to help">
            <RowList
              rows={ways.map(({ ctas, ...way }) => ({
                ...way,
                actions:
                  ctas.length > 0 &&
                  ctas.map((cta) => (
                    <a
                      key={cta.label}
                      href={cta.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      {cta.label}
                    </a>
                  )),
              }))}
            />
          </Section>
        </PageColumns>
      </PageBody>
    </main>
  );
}
