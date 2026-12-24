import type { Metadata } from "next";
import { Suspense } from "react";
import { WizardClient } from "./wizard-client";
import { PageBody } from "@/components/page-body";
import { PageHeader } from "@/components/page-header";
import { getAllDistros } from "@/lib/distros";

export const metadata: Metadata = {
  title: "Distro Wizard - Find Your Perfect Linux Distribution",
  description:
    "Answer 6 quick questions and get personalized Linux distribution recommendations tailored to your experience level, use case, hardware, and preferences.",
  keywords: [
    "Linux distro quiz",
    "best Linux distro for me",
    "Linux distribution finder",
    "Linux recommendation",
    "which Linux should I use",
    "Linux wizard",
  ],
  alternates: { canonical: "https://distrodb.xyz/wizard" },
  openGraph: {
    type: "website",
    url: "https://distrodb.xyz/wizard",
    title: "Distro Wizard - Find Your Perfect Linux Distribution",
    description:
      "Answer 6 quick questions and get personalized Linux distribution recommendations tailored to your experience level, use case, hardware, and preferences.",
    siteName: "DistroDB",
  },
  robots: { index: true, follow: true },
};

export default async function WizardPage() {
  const distros = await getAllDistros();

  return (
    <main>
      <PageHeader
        title="Distro wizard"
        description={
          <>
            6 questions. Personalized Linux recommendations. No &quot;just use Arch&quot; jokes
            (probably).
          </>
        }
      />
      <PageBody>
        <div id="wizard" className="scroll-mt-4">
          <Suspense fallback={null}>
            <WizardClient distros={distros} />
          </Suspense>
        </div>
      </PageBody>
    </main>
  );
}
