"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, GithubIcon, Menu01Icon } from "@hugeicons/core-free-icons";
import { Logo } from "@/components/logo";
import { BAND_BUTTON, BAND_FOCUS } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { FEATURED_COMPARISONS } from "@/lib/comparisons";
import { GITHUB_URL, legalLinks, primaryLinks, type NavLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const MAIN_LINKS: NavLink[] = [{ title: "All distros", href: "/" }, ...primaryLinks];

// Same box for the open and close buttons, so that they swap in place. The
// pseudo-element makes the tap area 44px.
const TOGGLE = "relative h-9 px-3 text-xs after:absolute after:-inset-1";

type MobileNavProps = {
  projectLinks: NavLink[];
  className?: string;
};

export function MobileNav({ projectLinks, className }: MobileNavProps) {
  const pathname = usePathname();
  // The page the menu was opened on: going anywhere else, also with the back
  // button, closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpenOn(null);

  return (
    <Sheet open={openOn === pathname} onOpenChange={(open) => setOpenOn(open ? pathname : null)}>
      <SheetTrigger render={<Button variant="outline" className={cn(TOGGLE, className)} />}>
        <HugeiconsIcon icon={Menu01Icon} size="0.875rem" />
        Menu
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        initialFocus={closeRef}
        className="overflow-y-auto overscroll-contain data-[side=right]:w-full data-[side=right]:border-l-0 data-[side=right]:sm:border-l"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>

        <div className="bg-primary text-primary-foreground sticky top-0 z-10 flex shrink-0 items-center justify-between px-4 py-3">
          <Logo onClick={close} className={BAND_FOCUS} />
          <SheetClose ref={closeRef} render={<Button className={cn(BAND_BUTTON, TOGGLE)} />}>
            <HugeiconsIcon icon={Cancel01Icon} size="0.875rem" />
            Close
          </SheetClose>
        </div>

        <nav aria-label="Main" className="bg-primary text-primary-foreground shrink-0 pt-2 pb-5">
          <ul>
            {MAIN_LINKS.map((link) => {
              const current = isCurrent(link.href, pathname);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={close}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "active:bg-background/10 flex h-12 items-center px-4 text-2xl font-extrabold tracking-tight",
                      BAND_FOCUS,
                      "focus-visible:-outline-offset-2",
                      current && "bg-background text-primary active:bg-background"
                    )}
                  >
                    {link.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex flex-col gap-5 px-4 pt-6 pb-4">
          <MenuSection title="Comparisons">
            {FEATURED_COMPARISONS.map((link) => (
              <MenuLink key={link.href} {...link} pathname={pathname} onClick={close} />
            ))}
          </MenuSection>
          <MenuSection title="Project">
            {projectLinks.map((link) => (
              <MenuLink key={link.href} {...link} pathname={pathname} onClick={close} />
            ))}
            <li>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(MENU_LINK, "gap-1.5")}
              >
                <HugeiconsIcon icon={GithubIcon} size="0.875rem" />
                GitHub
              </a>
            </li>
          </MenuSection>
          <ul className="border-border text-muted-foreground grid grid-cols-2 gap-x-4 border-t pt-1">
            {legalLinks.map((link) => (
              <MenuLink key={link.href} {...link} pathname={pathname} onClick={close} />
            ))}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** Blog posts count as the blog, distro pages don't count as the catalog. */
function isCurrent(href: string, pathname: string): boolean {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

function MenuSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="border-border border-b pb-2 text-sm font-bold">{title}</h2>
      <ul className="mt-1 grid grid-cols-2 gap-x-4">{children}</ul>
    </section>
  );
}

const MENU_LINK =
  "hover:text-primary aria-[current=page]:text-primary focus-visible:ring-ring/50 flex min-h-10 items-center text-xs transition-colors outline-none focus-visible:ring-1";

function MenuLink({
  title,
  href,
  pathname,
  onClick,
}: NavLink & { pathname: string; onClick: () => void }) {
  return (
    <li>
      <Link
        href={href}
        onClick={onClick}
        aria-current={isCurrent(href, pathname) ? "page" : undefined}
        className={MENU_LINK}
      >
        {title}
      </Link>
    </li>
  );
}
