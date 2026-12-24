import Link from "next/link";
import { BAND_BUTTON, BAND_BUTTON_SOLID, PageHeader } from "@/components/page-header";
import { cn } from "@/lib/utils";

const TERMINAL = [
  { command: "cd /this-page", output: "bash: cd: /this-page: No such file or directory" },
  { command: "echo $?", output: "404" },
];

export default function NotFound() {
  return (
    <main>
      <PageHeader
        title="Page not found"
        description="The distro or page you requested isn't in the database. Check the URL or browse all distros."
        aside={
          <div aria-hidden className="bg-background text-foreground p-4 text-xs leading-relaxed">
            {TERMINAL.map(({ command, output }) => (
              <div key={command} className="mb-2">
                <Prompt /> {command}
                <div className="text-muted-foreground">{output}</div>
              </div>
            ))}
            <Prompt />{" "}
            <span className="bg-foreground/70 inline-block h-4 w-2 align-middle motion-safe:animate-pulse" />
          </div>
        }
      >
        <Link href="/" className={cn(BAND_BUTTON_SOLID, "text-primary")}>
          Browse all distros
        </Link>
        <Link href="/wizard" className={BAND_BUTTON}>
          Take the quiz
        </Link>
      </PageHeader>
    </main>
  );
}

function Prompt() {
  return (
    <>
      <span className="text-primary">user@distrodb</span>:~$
    </>
  );
}
