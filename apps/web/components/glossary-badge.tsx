import Link from "next/link";
import { badgeVariants } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { GLOSSARY, findGlossaryKey } from "@/lib/glossary";

type GlossaryBadgeProps = {
  /** The text to display inside the badge. */
  label: string;
  /**
   * Explicit glossary key. If omitted the key is resolved automatically
   * from the label via findGlossaryKey().
   */
  glossaryKey?: string;
};

/** Links to the glossary when the term is there, plain text otherwise. */
export function GlossaryBadge({ label, glossaryKey }: GlossaryBadgeProps) {
  const key = glossaryKey ?? findGlossaryKey(label);
  const entry = key ? GLOSSARY[key] : undefined;

  if (!entry) {
    return (
      <span className={cn(badgeVariants({ variant: "outline" }), "text-foreground/75 h-6")}>
        {label}
      </span>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={
            <Link
              href={`/glossary#${key}`}
              className={cn(badgeVariants({ variant: "secondary" }), "hover:text-primary h-6")}
            />
          }
        >
          {label}
        </TooltipTrigger>
        <TooltipContent className="max-w-60">{entry.description}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
