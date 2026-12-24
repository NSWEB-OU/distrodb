export const GITHUB_URL = "https://github.com/NSWEB-OU/distrodb";

export type NavLink = { title: string; href: string };

export const primaryLinks: NavLink[] = [
  { title: "Distro wizard", href: "/wizard" },
  { title: "Glossary", href: "/glossary" },
  { title: "Resources", href: "/resources" },
  { title: "Popularity", href: "/popularity" },
  { title: "Blog", href: "/blog" },
];

export const legalLinks: NavLink[] = [
  { title: "Privacy Policy", href: "/privacy" },
  { title: "Terms of Service", href: "/terms" },
];
