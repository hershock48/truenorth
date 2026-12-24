import Link from "next/link";
import OpenNow from "@/components/OpenNow";
import { uniformDailySpan } from "@/data/shops";
import {
  ORDERING_LIVE,
  SEASON_CLOSED_LINE,
  formatHour,
  fullAddress,
  isClosedForSeason,
  mapsEmbedUrl,
  mapsUrl,
  openShop,
  reopenLabel,
  orderHref,
  shopHref,
  type Location,
} from "@/data/site";
import type { Flavor } from "@/data/flavors";

/**
 * A shop card, built to the shape the pjs build proved: the NAME leads, a
 * live status sits beside it, the hours are a real table, and two real
 * buttons close it out. The old version opened with a half-height Google
 * map, which took all the visual weight and made two shops look like two
 * map widgets, the map lives on the shop's own page, where someone who
 * wants directions is already headed.
 *
 * `showMap` puts it back for /contact, where a map IS the point.
 * `scooping` adds a few of what that counter has today, the difference
 * between "here are our addresses" and "here is what you would eat".
 */
export default function MapCard({
  location,
  showMap = false,
  scooping = [],
  total = scooping.length,
  stale = false,
}: {
  location: Location;
  showMap?: boolean;
  scooping?: Flavor[];
  /** Every flavor in this shop's case, all boards, so the card can say how
      many more there are than the few it shows. */
  total?: number;
  /** The board has not been updated in days (liveCase.ts), so the chips
      are "on the board", not "scooping today". */
  stale?: boolean;
}) {
  // The card shows a taste, five chips. Without a count beside them the
  // five read as the whole case (Kevin, 6 Dec 2026: "it looks like those
  // are the only ones that are there"), so the sixth chip is a link that
  // says how many more and goes to this shop's full board.
  const shown = scooping.slice(0, 5);
  const more = Math.max(0, total - shown.length);
  const span = uniformDailySpan(location.hours);
  // Shut for the winter: no hours table to read, and the second button
  // sends people to the shop that is scooping instead of a phone nobody
  // is standing next to. With every shop shut there is no second button:
  // the address and the number stay in the card as links.
  const seasonShut = isClosedForSeason(location);
  const elsewhere = seasonShut ? openShop(location) : undefined;
  const reopens = seasonShut ? reopenLabel(location) : null;

  return (
    <div className="lift flex h-full flex-col overflow-hidden rounded-[--radius-panel] border border-ink/10 bg-white">
      {/* A ribbon of the shop's colors, so a card reads as ice cream at a
          glance. The full sprinkle run (tn-ribbon), and a touch taller: the
          old scoop-to-teal gradient was three quiet colors doing a quiet
          thing on a page already reading too quiet. */}
      <div aria-hidden className="tn-ribbon h-2 w-full" />

      {showMap ? (
        <iframe
          src={mapsEmbedUrl(location)}
          title={`Map to True North Ice Cream ${location.name}`}
          loading="lazy"
          className="h-56 w-full border-0"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : null}

      <div className="@container flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-ink">
            {location.name}
          </h3>
          <OpenNow location={location} pill />
        </div>
        <p className="mt-1.5 text-sm text-ink-soft">{location.note}</p>

        {/* Hours as a table, pjs-style. One row while every day matches; the
            moment a day diverges it becomes seven honest rows. */}
        <dl className="mt-4 border-y border-ink/10 py-3 text-sm">
          {seasonShut ? (
            <>
              <div className="flex justify-between gap-4">
                <dt className="font-medium text-ink-soft">Hours</dt>
                <dd className="font-semibold text-ink">{SEASON_CLOSED_LINE}</dd>
              </div>
              {reopens ? (
                <div className="flex justify-between gap-4 pt-1">
                  <dt className="font-medium text-ink-soft">Reopening</dt>
                  <dd className="font-semibold text-ink">{reopens}</dd>
                </div>
              ) : null}
            </>
          ) : span ? (
            <div className="flex justify-between gap-4">
              <dt className="font-medium text-ink-soft">Every day</dt>
              <dd className="font-semibold text-ink">
                {formatHour(span.open)} to {formatHour(span.close)}
              </dd>
            </div>
          ) : (
            location.hours.map((h) => (
              <div key={h.day} className="flex justify-between gap-4 py-0.5">
                <dt className="font-medium text-ink-soft">{h.label}</dt>
                <dd className="font-semibold text-ink">
                  {formatHour(h.open)} to {formatHour(h.close)}
                </dd>
              </div>
            ))
          )}
        </dl>

        <address className="mt-4 text-sm not-italic leading-relaxed text-ink">
          <a
            href={mapsUrl(location)}
            target="_blank"
            rel="noopener noreferrer"
            className="tap font-medium text-north-deep underline-offset-4 hover:underline"
          >
            {fullAddress(location)}
          </a>
          <br />
          <a
            href={location.phoneHref}
            className="tap font-medium text-north-deep underline-offset-4 hover:underline"
          >
            {location.phone}
          </a>
        </address>

        {scooping.length > 0 ? (
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
              {stale ? "On the board" : "Scooping today"}
            </p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {shown.map((f, i) => (
                <li
                  key={f.name}
                  className={`rounded-full px-3 py-1 text-sm font-medium text-ink ${
                    /* Warmer cycle than the old one: fuller mint, blush and
                       sherbet tints in place of the gray-leaning cherry/15
                       and waffle/15. Ink text on every tint, AA everywhere. */
                    ["bg-scoop", "bg-mint/70", "bg-blush", "bg-sherbet/30", "bg-north/15"][i % 5]
                  }`}
                >
                  {f.name}
                </li>
              ))}
              {more > 0 ? (
                <li>
                  <Link
                    href={`/flavors?at=${location.slug}`}
                    className="inline-flex rounded-full px-3 py-1 text-sm font-semibold text-north-deep ring-1 ring-inset ring-north-deep/40 hover:bg-north/10 hover:ring-north-deep"
                  >
                    and {more} more, see them all
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}

        {/* Buttons, not text links, the pjs card ends on something you press.
            In a narrow card (a phone, or two cards side by side on a small
            laptop) the shop button takes the first row and the others share
            the second: three natural-width buttons left "Call" alone on a
            row of its own. A wide card runs all three in one line. */}
        <div className="mt-auto flex flex-wrap gap-3 pt-5">
          {ORDERING_LIVE ? (
            <>
              <Link href={orderHref(location)} className="btn-primary !px-5 !py-2.5 text-sm">
                Order from {location.name}
              </Link>
              <Link href={shopHref(location)} className="btn-secondary !px-5 !py-2.5 text-sm">
                Details
              </Link>
            </>
          ) : (
            <>
              <Link
                href={shopHref(location)}
                className="btn-primary w-full !px-5 !py-2.5 text-sm @md:w-auto"
              >
                The {location.name} shop
              </Link>
              {elsewhere ? (
                <Link
                  href={shopHref(elsewhere)}
                  className="btn-secondary flex-1 !px-5 !py-2.5 text-sm @md:flex-none"
                >
                  {elsewhere.name} is open
                </Link>
              ) : seasonShut ? null : (
                <>
                  {/* Directions beside Call: the address above is a link, but
                      a small one, and getting there is the commonest reason
                      anyone opens this card on a phone. */}
                  <a
                    href={mapsUrl(location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Directions to the ${location.name} shop`}
                    className="btn-secondary flex-1 !px-5 !py-2.5 text-sm @md:flex-none"
                  >
                    Directions
                  </a>
                  <a
                    href={location.phoneHref}
                    aria-label={`Call the ${location.name} shop`}
                    className="btn-secondary flex-1 !px-5 !py-2.5 text-sm @md:flex-none"
                  >
                    Call
                  </a>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
