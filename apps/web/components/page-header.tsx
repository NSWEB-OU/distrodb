import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

/** For links and buttons on a colored band, where the usual ring is invisible. */
export const BAND_FOCUS =
  "focus-visible:outline-background focus-visible:outline-2 focus-visible:outline-offset-2";

/** Main action on a band. Add the band's text color, e.g. `text-primary`. */
export const BAND_BUTTON_SOLID = cn(
  buttonVariants(),
  "bg-background [a]:hover:bg-background/85 h-11 px-4 text-sm",
  BAND_FOCUS
);

export const BAND_BUTTON = cn(
  buttonVariants(),
  "border-background text-background h-11 cursor-pointer bg-transparent px-4 text-sm",
  "hover:bg-background/10 [a]:hover:bg-background/10 aria-pressed:bg-background aria-pressed:text-foreground",
  BAND_FOCUS
);

type PageHeaderProps = {
  title: string;
  description: ReactNode;
  /** Above the title. */
  breadcrumb?: ReactNode;
  /** Card on the right, below the text on small screens. */
  aside?: ReactNode;
  /** Actions under the text. */
  children?: ReactNode;
};

/** The home page's amber band for the inner pages. */
export function PageHeader({ title, description, breadcrumb, aside, children }: PageHeaderProps) {
  return (
    <section className="bg-primary text-primary-foreground px-4">
      <div
        className={cn(
          "mx-auto grid w-full max-w-7xl items-center gap-8 py-8 md:py-10 lg:gap-10",
          aside && "lg:grid-cols-[minmax(0,1fr)_27rem]"
        )}
      >
        <div className="min-w-0">
          {breadcrumb && <div className="mb-6">{breadcrumb}</div>}
          <h1 className="text-3xl font-extrabold tracking-tight text-balance md:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-pretty">{description}</p>
          {children && (
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">{children}</div>
          )}
        </div>
        {aside}
      </div>
    </section>
  );
}
