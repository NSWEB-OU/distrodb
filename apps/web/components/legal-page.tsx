import type { ReactNode } from "react";
import { PageBody, PageWithIndex } from "@/components/page-body";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";

export type LegalSection = { id: string; title: string; content: ReactNode };

type LegalPageProps = {
  title: string;
  updated: string;
  sections: LegalSection[];
};

export function LegalPage({ title, updated, sections }: LegalPageProps) {
  return (
    <main>
      <PageHeader title={title} description={`Last updated: ${updated}`} />

      <PageBody>
        <PageWithIndex items={sections.map(({ id, title }) => ({ id, label: title }))}>
          {sections.map(({ id, title, content }) => (
            <Section key={id} id={id} title={title}>
              <div className="text-foreground/80 flex max-w-[75ch] flex-col gap-3 text-sm leading-relaxed">
                {content}
              </div>
            </Section>
          ))}
        </PageWithIndex>
      </PageBody>
    </main>
  );
}
