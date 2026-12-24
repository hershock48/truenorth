import type { Metadata } from "next";
import Link from "next/link";
import FlavorBoards from "@/components/FlavorBoards";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import { caseFor } from "@/data/liveCase";
import {
  ORDERING_LIVE,
  SEASON_CLOSED_LINE,
  isClosedForSeason,
  locations,
  locationBySlug,
  openShop,
  reopenLabel,
  orderHref,
  shopHref,
} from "@/data/site";

export const metadata: Metadata = {
  title: "Flavors",
  description:
    "What's in the case today at True North Ice Cream, shop by shop: hand-scooped flavors, soft serve, dairy-free scoops and sorbets, and 21+ adult flavors.",
  alternates: { canonical: "/flavors" },
};

/*
  This page reads ?at=, so it is request-rendered, not ISR (the build output
  marks it dynamic). The live board still refreshes on the same clock: the
  feed fetch in liveCase.ts carries its own 60s revalidate, and this export
  keeps that default honest for anything else fetched here.
*/
export const revalidate = 60;

/*
  ONE SHOP AT A TIME, ALWAYS.

  This page used to merge both cases into a single list with "{Shop} only"
  chips, and it was the site's worst screen: you could not tell whose case
  you were reading, and the honest answer, "some of these, at one of our
  two shops", is useless to someone deciding where to drive. Worse, it
  was actively misleading: Battle Creek scoops one hand-scooped flavor
  today, and the merged page showed twelve.

  So there is no merged view. Pick a shop; see that shop's case; every
  heading says which shop it is.
*/
export default async function FlavorsPage({
  searchParams,
}: {
  searchParams: Promise<{ at?: string }>;
}) {
  const { at } = await searchParams;
  const shop = locationBySlug(at ?? "") ?? locations[0];
  const { boards, updatedLabel, stale } = await caseFor(shop.key);
  const count = boards.reduce((n, b) => n + b.flavors.length, 0);
  /*
    An empty case never reads "0 flavors scooping". A shop shut for the
    winter (site.ts closedForSeason) says so and points at the shop that is
    open; an open shop with nothing on its board says to call.
  */
  const seasonShut = isClosedForSeason(shop);
  const elsewhere = seasonShut ? openShop(shop) : undefined;
  const serving = elsewhere ?? shop;
  const reopens = seasonShut ? reopenLabel(shop) : null;
  // Every shop shut: there is no case to ask about and nobody at the phone.
  const nobodyScooping = seasonShut && !elsewhere;
  const lede = seasonShut
    ? `Our ${shop.name} shop is ${SEASON_CLOSED_LINE.toLowerCase()}, so its case is empty.${
        reopens ? ` We reopen ${reopens}.` : ""
      }${
        elsewhere ? ` ${elsewhere.name} is scooping every day: pick it below to see the case.` : ""
      }`
    : count === 0
      ? `Nothing is on the ${shop.name} board right now. Call the shop and we will tell you what is in the case.`
      : stale
        ? // An old board never says "right now": the date leads, and the
          // line under the boards sends anyone chasing a flavor to the phone.
          `${count} flavors on the board, last updated ${updatedLabel}.`
        : `${count} flavors scooping right now. Last updated ${updatedLabel}.`;

  return (
    <>
      <PageHero kicker="The board" title={`In the ${shop.name} case`} lede={lede} compact />

      <section className="mx-auto max-w-6xl px-5 pb-20">
        {/* The shop is the first decision, and it is never implied. */}
        <Reveal>
          <div
            role="tablist"
            aria-label="Choose a shop"
            className="mb-5 flex flex-wrap gap-3"
          >
            {locations.map((l) => {
              const current = l.key === shop.key;
              return (
                <Link
                  key={l.key}
                  href={`/flavors?at=${l.slug}`}
                  role="tab"
                  aria-selected={current}
                  className={`tap rounded-full px-6 py-3 font-semibold transition-colors ${
                    current
                      ? "bg-north-deep text-cream"
                      : "border border-ink/20 text-ink hover:border-north-deep hover:text-north-deep"
                  }`}
                >
                  {l.name}
                </Link>
              );
            })}
          </div>
        </Reveal>

        {/* The key, the two allergen switches, the jump row and the boards. */}
        <FlavorBoards boards={boards} />

        <Reveal>
          <div className="mt-10 rounded-[--radius-panel] bg-cream-dim px-6 py-6 md:px-8">
            {/* The N and G key moved to the top of the boards (FlavorBoards),
                where the marks start. */}
            <p className="text-ink">
              Adult flavors are 21 and up, ID at the counter. Everything is made without added
              dyes or hormones.
            </p>
            {nobodyScooping ? null : (
              <p className="mt-3 text-ink-soft">
                Chasing a favorite? Call {serving.name} at{" "}
                <a
                  href={serving.phoneHref}
                  className="font-medium text-north-deep underline-offset-4 hover:underline"
                >
                  {serving.phone}
                </a>{" "}
                and we will tell you if it is in today.
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              {/* Ordering is built and off (ORDERING_LIVE): this was the one
                  entry point not behind the flag, pointing at a page that 404s. */}
              {ORDERING_LIVE ? (
                <>
                  <Link href={orderHref(shop)} className="btn-primary text-sm">
                    Order from {shop.name}
                  </Link>
                  <Link href={shopHref(shop)} className="btn-secondary text-sm">
                    The {shop.name} shop
                  </Link>
                </>
              ) : (
                <>
                  <Link href={shopHref(shop)} className="btn-primary text-sm">
                    The {shop.name} shop
                  </Link>
                  {/* The board has no prices on it, and someone who read to
                      the end of it is asking what a scoop costs. */}
                  <Link href="/menu" className="btn-secondary text-sm">
                    Menu and prices
                  </Link>
                  {nobodyScooping ? null : (
                    <a href={serving.phoneHref} className="btn-secondary text-sm">
                      Call {serving.phone}
                    </a>
                  )}
                </>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
