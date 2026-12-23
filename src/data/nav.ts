import { ORDERING_LIVE, locations, shopHref } from "@/data/site";

/*
  The page links, in one place, because three surfaces list them: the desktop
  bar, the phone panel and the footer. Ordering is built but off, see
  ORDERING_LIVE in site.ts.
*/
export type NavLink = { href: string; label: string };

export const navLinks: NavLink[] = [
  { href: "/flavors", label: "Flavors" },
  { href: "/menu", label: "Menu" },
  ...(ORDERING_LIVE ? [{ href: "/order", label: "Order" }] : []),
  { href: "/catering", label: "Catering" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** One link per shop page. The phone panel lists them; the desktop bar has
    no room for two more, and the footer already heads each column with one. */
export const shopLinks: NavLink[] = locations.map((l) => ({
  href: shopHref(l),
  label: `${l.name} shop`,
}));

/** The phone panel: the shops sit right after the two things people come
    for, the case and the prices. */
export const phoneLinks: NavLink[] = [
  ...navLinks.slice(0, 2),
  ...shopLinks,
  ...navLinks.slice(2),
];
