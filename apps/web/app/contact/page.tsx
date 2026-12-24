import type { Metadata } from "next";
import { LinkList } from "@/components/link-list";
import { PageBody, PageColumns } from "@/components/page-body";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the DistroDB team. Have a question, suggestion, or just want to say hi? We'd love to hear from you.",
  alternates: { canonical: "https://distrodb.xyz/contact" },
  openGraph: {
    type: "website",
    url: "https://distrodb.xyz/contact",
    title: "Contact | DistroDB",
    description:
      "Get in touch with the DistroDB team. Have a question, suggestion, or just want to say hi?",
    siteName: "DistroDB",
  },
  robots: { index: true, follow: true },
};

const CHANNELS = [
  {
    label: "GitHub",
    hint: "Open an issue or contribute to the project",
    href: "https://github.com/NSWEB-OU/distrodb",
  },
  {
    label: "Twitter / X",
    hint: "Follow us for updates and announcements",
    href: "https://x.com/distrodbproject",
  },
  { label: "Email", hint: "hello@distrodb.xyz", href: "mailto:hello@distrodb.xyz" },
];

export default function ContactPage() {
  return (
    <main>
      <PageHeader
        title="Contact"
        description="Have a question, suggestion, or want to contribute? Fill out the form or reach us through one of the channels."
      />

      <PageBody>
        <PageColumns
          aside={
            <Section id="channels" title="Other channels">
              <LinkList links={CHANNELS} />
            </Section>
          }
        >
          <Section id="message" title="Send a message">
            <ContactForm />
          </Section>
        </PageColumns>
      </PageBody>
    </main>
  );
}
