"use client";

import { useState } from "react";
import Link from "next/link";
import FlavorBoardCard from "@/components/FlavorBoardCard";
import Reveal from "@/components/Reveal";
import { boardColumnSplit } from "@/data/shops";
import type { Allergen, Board } from "@/data/flavors";

/**
 * One shop's whole case, with the three things a fifty-flavor list needs on
 * a phone (Kevin, 23 Dec 2026, the page ran nine screens):
 *
 *   1. The N and G marks explained at the TOP. The key used to sit under
 *      the last board, so the marks went unexplained for the whole read.
 *   2. Two switches that hide the flavors carrying a mark.
 *   3. A row of board names that stays under the header and jumps to each,
 *      with the price list beside it.
 *
 * The switches say "hide", never "nut free" or "gluten free". A flavor
 * without a mark has no nuts in the recipe; that is all the mark knows, and
 * the line under the switches sends anyone with an allergy to the counter.
 */

const FILTERS: { allergen: Allergen; label: string }[] = [
  { allergen: "nuts", label: "Hide nuts" },
  { allergen: "gluten", label: "Hide gluten" },
];

const jumpId = (key: string) => `jump-${key}`;

export default function FlavorBoards({ boards }: { boards: Board[] }) {
  const [hide, setHide] = useState<Allergen[]>([]);
  const toggle = (a: Allergen) =>
    setHide((h) => (h.includes(a) ? h.filter((x) => x !== a) : [...h, a]));

  const total = boards.reduce((n, b) => n + b.flavors.length, 0);
  if (total === 0) return null;

  const shownBoards = boards.map((b) => ({
    ...b,
    flavors: b.flavors.filter((f) => !f.allergens?.some((a) => hide.includes(a))),
  }));
  const showing = shownBoards.reduce((n, b) => n + b.flavors.length, 0);
  // Only offer a switch for a mark this case actually carries.
  const filters = FILTERS.filter((f) =>
    boards.some((b) => b.flavors.some((fl) => fl.allergens?.includes(f.allergen))),
  );
  // Split on the FULL boards, so a card never changes column when a switch flips.
  const split = boardColumnSplit(boards);
  const columns = [shownBoards.slice(0, split), shownBoards.slice(split)].filter(
    (c) => c.length > 0,
  );

  /*
    A jump moves the page and the keyboard focus, and leaves the address bar
    alone: with plain #links every jump became a Back-button stop, so leaving
    the page took five presses.
  */
  const jump = (e: React.MouseEvent<HTMLAnchorElement>, key: string) => {
    const target = document.getElementById(jumpId(key));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView();
    target.focus({ preventScroll: true });
  };

  return (
    <div>
      {/*
        The switches ARE the key: each carries the mark it hides, so "N" is
        explained by the button that says nuts. The first version was a
        white panel with the key on one line, the switches on the next and
        the allergy line under that, and on a phone it pushed the first
        flavor off the first screen (walkthrough, 23 Dec 2026).
      */}
      {filters.length > 0 ? (
        <div className="mb-3">
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => {
              const on = hide.includes(f.allergen);
              return (
                <button
                  key={f.allergen}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(f.allergen)}
                  className={`tap gap-2 rounded-full pl-3 pr-4 text-sm font-semibold transition-colors ${
                    on
                      ? "bg-north-deep text-cream"
                      : "border border-ink/20 bg-white text-ink hover:border-north-deep hover:text-north-deep"
                  }`}
                >
                  {/* A box that fills with a tick, so the switch reads as
                      on or off without relying on the fill colour alone. */}
                  <svg
                    aria-hidden
                    viewBox="0 0 16 16"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="1.5" y="1.5" width="13" height="13" rx="3.5" />
                    {on ? <path d="M4.5 8.4l2.4 2.4 4.6-5" /> : null}
                  </svg>
                  {f.label}
                  {/* The same mark the flavors carry, drawn here as a
                      picture: the button already says the word. */}
                  <span
                    aria-hidden
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-cream-dim text-[0.7rem] font-bold text-ink"
                  >
                    {f.allergen === "nuts" ? "N" : "G"}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-ink-soft">
            <span aria-live="polite">
              {hide.length > 0 ? `Showing ${showing} of ${total} flavors. ` : null}
            </span>
            Have an allergy? Tell us at the counter.
          </p>
        </div>
      ) : null}

      {boards.length > 1 ? (
        <div
          className="sticky z-30 -mx-5 mb-4 flex items-center gap-3 border-b border-ink/10 bg-cream/95 px-5 py-2 backdrop-blur"
          style={{ top: "var(--header-h)" }}
        >
          <nav aria-label="Jump to a board" className="min-w-0 flex-1">
            {/* One row that scrolls sideways on a phone. Wrapped, four names
                took three rows and the bar ate a fifth of the screen. */}
            <ul className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {shownBoards.map((b) => (
                <li key={b.key} className="shrink-0">
                  <a
                    href={`#${jumpId(b.key)}`}
                    onClick={(e) => jump(e, b.key)}
                    className="tap gap-2 whitespace-nowrap rounded-full border border-ink/15 bg-white px-4 text-sm font-semibold text-ink hover:border-north-deep hover:text-north-deep"
                  >
                    {b.title}
                    <span className="font-medium text-ink-soft">{b.flavors.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {/* The board carries no prices, so the price list rides along with
              it: one tap away however far down the flavors someone is. */}
          <Link
            href="/menu"
            className="tap shrink-0 border-l border-ink/15 pl-3 text-sm font-semibold text-north-deep underline-offset-4 hover:underline"
          >
            Prices
          </Link>
        </div>
      ) : null}

      <div className="grid items-start gap-8 md:grid-cols-2">
        {columns.map((col, c) => (
          <div key={c} className="grid gap-8">
            {col.map((board) => (
              <div
                key={board.key}
                id={jumpId(board.key)}
                tabIndex={-1}
                className="outline-none"
                /* Clear the sticky header AND the jump row under it. */
                style={{ scrollMarginTop: "calc(var(--header-h) + 5rem)" }}
              >
                <Reveal delay={c * 80}>
                  <FlavorBoardCard
                    board={board}
                    emptyNote="Every flavor on this board is hidden by the switches above."
                  />
                </Reveal>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
