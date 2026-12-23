"use client";

import { StatusDot, useOpenState } from "@/components/OpenNow";
import { isClosedForSeason, locations, mapsUrl, type Location } from "@/data/site";

/**
 * The line under the header, on every page: is the shop open, how do I get
 * there, how do I call. Those are the three things a phone visitor came for,
 * and the open badge used to sit a full screen down the home page (Kevin,
 * 23 Dec 2026).
 *
 * It scrolls away with the page. The header above it is the sticky part, and
 * a second sticky row would take a tenth of a phone screen for good.
 *
 * One row per shop that is open this season. A shop shut for the winter has
 * no row at all: the cards and the shop page already say so, and a row with
 * a Directions button to a locked door is worse than no row.
 */
function Row({ location }: { location: Location }) {
  const state = useOpenState(location.hours);
  return (
    /*
      min-h-12 with the text free to take two lines: the words change when
      the browser clock answers ("Open noon to 9pm, every day" becomes "Open
      until 9pm"), and a row that grew or shrank with them would shove the
      page. Two lines of this type fit inside the row's height either way.
    */
    <div className="flex min-h-12 items-center justify-between gap-4 md:justify-start md:gap-8">
      <p className="flex min-w-0 items-center gap-2 text-sm font-medium leading-5 text-ink">
        {state ? (
          <StatusDot open={state.open} />
        ) : (
          <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-current opacity-30" aria-hidden />
        )}
        <span className="[text-wrap:balance]">
          <span className="font-semibold">{location.name}</span>
          <span aria-hidden> · </span>
          <span className="sr-only">: </span>
          {state ? state.short : location.hoursSummary}
        </span>
      </p>
      <p className="flex shrink-0 items-center gap-4 text-sm font-semibold">
        <a
          href={mapsUrl(location)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Directions to the ${location.name} shop`}
          className="tap text-north-deep underline-offset-4 hover:underline"
        >
          Directions
        </a>
        <a
          href={location.phoneHref}
          aria-label={`Call the ${location.name} shop`}
          className="tap text-north-deep underline-offset-4 hover:underline"
        >
          Call
        </a>
      </p>
    </div>
  );
}

export default function ShopStatusBar() {
  const open = locations.filter((l) => !isClosedForSeason(l));
  if (open.length === 0) return null;
  return (
    <aside aria-label="Open today" className="border-b border-ink/10 bg-cream-dim">
      <div
        className={`mx-auto grid max-w-6xl gap-x-10 px-5 ${open.length > 1 ? "md:grid-cols-2" : ""}`}
      >
        {open.map((l) => (
          <Row key={l.key} location={l} />
        ))}
      </div>
    </aside>
  );
}
