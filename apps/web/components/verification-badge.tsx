import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkBadge02Icon, Alert02Icon } from "@hugeicons/core-free-icons";
import { badgeVariants } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type VerificationBadgeProps = {
  verified: boolean;
  /** ISO timestamp of the last edit to this entry. */
  updatedAt: string;
  /**
   * "default" renders a full text badge (detail page). "inline" renders only the
   * icon, to sit next to a distro name in the catalog.
   */
  variant?: "default" | "inline";
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function VerificationBadge({
  verified,
  updatedAt,
  variant = "default",
}: VerificationBadgeProps) {
  const date = formatDate(updatedAt);

  const label = verified ? "Verified" : "Needs moderation";
  const description = verified
    ? `An admin has manually reviewed and confirmed the accuracy of this distro's information. Last changed on ${date}.`
    : `This entry hasn't been manually reviewed by an admin yet. Some information may be outdated or inaccurate. Last changed on ${date}.`;

  const icon = verified ? CheckmarkBadge02Icon : Alert02Icon;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={
            variant === "inline" ? (
              <span
                role="img"
                aria-label={label}
                className={cn(
                  "inline-flex shrink-0 cursor-default",
                  verified ? "text-emerald-400" : "text-amber-400"
                )}
              />
            ) : (
              <span
                className={cn(
                  badgeVariants({ variant: verified ? "default" : "outline" }),
                  "cursor-default",
                  verified
                    ? "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400"
                    : "border-amber-600/30 bg-amber-600/10 text-amber-700 dark:text-amber-400"
                )}
              />
            )
          }
        >
          <HugeiconsIcon icon={icon} size={variant === "inline" ? "0.875rem" : "0.75rem"} />
          {variant === "default" && label}
        </TooltipTrigger>
        <TooltipContent className="max-w-60">{description}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
