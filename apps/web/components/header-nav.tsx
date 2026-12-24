"use client";

import * as React from "react";
import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Separator } from "@/components/ui/separator";
import { MobileNav } from "@/components/mobile-nav";
import { buttonVariants } from "@/components/ui/button-variants";
import { FEATURED_COMPARISONS } from "@/lib/comparisons";
import { GITHUB_URL, legalLinks, primaryLinks } from "@/lib/navigation";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  GithubIcon,
  HeartAddIcon,
  InformationCircleIcon,
  Flag02Icon,
  Notebook01Icon,
  CustomerService01Icon,
} from "@hugeicons/core-free-icons";

type IconType = IconSvgElement;

const projectLinks: { title: string; href: string; description: string; icon: IconType }[] = [
  {
    title: "About",
    href: "/about",
    description: "The project, its goals, and how to contribute.",
    icon: InformationCircleIcon,
  },
  {
    title: "Roadmap",
    href: "/roadmap",
    description: "What's completed and what's coming next.",
    icon: Flag02Icon,
  },
  {
    title: "Changelog",
    href: "/changelog",
    description: "Every update and improvement shipped to DistroDB.",
    icon: Notebook01Icon,
  },
];

const supportLinks: { title: string; href: string; icon: IconType }[] = [
  { title: "Support us", href: "/support", icon: HeartAddIcon },
  { title: "Contact", href: "/contact", icon: CustomerService01Icon },
];

export function HeaderNav() {
  return (
    <div className="flex items-center gap-1">
      {/* Desktop navigation */}
      <NavigationMenu className="hidden flex-none lg:flex">
        <NavigationMenuList>
          {primaryLinks.map((link) => (
            <NavigationMenuItem key={link.title}>
              <NavigationMenuLink
                className={navigationMenuTriggerStyle()}
                render={<Link href={link.href}>{link.title}</Link>}
              />
            </NavigationMenuItem>
          ))}
          <NavigationMenuItem>
            <NavigationMenuTrigger>Comparisons</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-100 gap-2 md:w-125 md:grid-cols-2 lg:w-150">
                {FEATURED_COMPARISONS.map((item) => (
                  <ListItem key={item.title} title={item.title} href={item.href}>
                    {item.description}
                  </ListItem>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Project</NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid w-100 grid-cols-1 gap-4 p-1 sm:w-120 sm:grid-cols-[1.3fr_1fr] md:w-135 lg:w-150">
                <div>
                  <p className="text-muted-foreground mb-1 px-2 text-xs font-medium tracking-wider uppercase">
                    Project
                  </p>
                  <ul className="flex flex-col gap-1">
                    {projectLinks.map((item) => (
                      <ListItem
                        key={item.title}
                        title={item.title}
                        href={item.href}
                        icon={item.icon}
                      >
                        {item.description}
                      </ListItem>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col">
                  <p className="text-muted-foreground mb-1 px-2 text-xs font-medium tracking-wider uppercase">
                    Support
                  </p>
                  <ul className="flex flex-col">
                    {supportLinks.map((item) => (
                      <CompactListItem
                        key={item.title}
                        title={item.title}
                        href={item.href}
                        icon={item.icon}
                      />
                    ))}
                  </ul>
                  <Separator className="my-2" />
                  <ul className="flex flex-col">
                    {legalLinks.map((item) => (
                      <li key={item.title}>
                        <NavigationMenuLink
                          className="text-muted-foreground hover:text-foreground text-xs"
                          render={<Link href={item.href}>{item.title}</Link>}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>

      <Separator orientation="vertical" className="mx-1 hidden lg:block" />

      {/* Icon links */}
      <div className="hidden items-center gap-1 lg:flex">
        <Link
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub repository"
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <HugeiconsIcon icon={GithubIcon} size="1.125rem" />
        </Link>
      </div>

      <MobileNav projectLinks={[...projectLinks, ...supportLinks]} className="lg:hidden" />
    </div>
  );
}

function ListItem({
  title,
  children,
  href,
  icon,
  ...props
}: React.ComponentPropsWithoutRef<"li"> & { href: string; icon?: IconType }) {
  return (
    <li {...props}>
      <NavigationMenuLink
        render={
          <Link href={href}>
            {icon && (
              <span className="bg-muted text-muted-foreground mt-0.5 flex size-7 shrink-0 items-center justify-center self-start [&_svg]:size-3.5">
                <HugeiconsIcon icon={icon} />
              </span>
            )}
            <div className="flex flex-col gap-1 text-sm">
              <div className="leading-none font-medium">{title}</div>
              <div className="text-muted-foreground line-clamp-2">{children}</div>
            </div>
          </Link>
        }
      />
    </li>
  );
}

function CompactListItem({ title, href, icon }: { title: string; href: string; icon: IconType }) {
  return (
    <li>
      <NavigationMenuLink
        render={
          <Link href={href}>
            <HugeiconsIcon icon={icon} />
            {title}
          </Link>
        }
      />
    </li>
  );
}
