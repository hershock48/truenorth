"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import AnimatedLogo from "@/components/AnimatedLogo";
import { usePathname } from "next/navigation";
import { navLinks as links, phoneLinks } from "@/data/nav";
import { site } from "@/data/site";

export default function SiteHeader() {
  const pathname = usePathname();
  const ref = useRef<HTMLElement | null>(null);
  const [stuck, setStuck] = useState(false);
  /* The mobile menu remembers which page it was opened on. Navigating away
     changes the pathname, so `open` turns false by itself: no effect, no
     extra render, and the menu never hides the page you just arrived at. */
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const toggleMenu = () => setOpenAt(open ? null : pathname);

  /* Publish the measured header height so anchor offsets stay honest at
     every breakpoint instead of trusting a hardcoded guess. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () =>
      document.documentElement.style.setProperty("--header-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      ref={ref}
      data-stuck={stuck ? "" : undefined}
      className="site-header sticky top-0 z-40 bg-cream/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center" aria-label={`${site.name} home`}>
          {/*
            Their real logo with the compass star alive: scroll knocks the
            needle, stopping lets it settle back on north. See AnimatedLogo
            for how the mark stays pixel-identical to their PNG at rest.
          */}
          <AnimatedLogo className="h-9 md:h-10" />
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
              className="nav-link relative text-[0.95rem] font-semibold text-ink"
            >
              {l.label}
            </Link>
          ))}
          <Link href="/catering#inquiry" className="btn-primary !px-5 !py-2.5 text-sm">
            Book catering
          </Link>
        </nav>

        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close the page list" : "Open the page list"}
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink md:hidden"
        >
          {/*
            Three lines, not the word "Menu". On an ice cream shop's site
            "Menu" means the prices, and the panel this opens has a link
            called exactly that (Kevin, 23 Dec 2026). The lines cross into
            an X while the panel is open.
          */}
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      <nav
        id="mobile-nav"
        aria-label="Main menu"
        className={`${open ? "block" : "hidden"} border-t border-ink/10 bg-cream px-5 pb-5 pt-2 md:hidden`}
      >
        <ul>
          {phoneLinks.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className="tap block w-full py-1 text-base font-semibold text-ink"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/catering#inquiry" className="btn-primary mt-3 w-full text-sm">
          Book catering
        </Link>
      </nav>
    </header>
  );
}
