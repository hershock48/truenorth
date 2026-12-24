"use client";

import { StatusDot, useOpenState } from "@/components/OpenNow";
import { uniformDailySpan } from "@/data/shops";
import {
  formatHour,
  isClosedForSeason,
  locations,
  SEASON_CLOSED_LINE,
  mapsUrl,
  reopenLabel,
  type Location,
} from "@/data/site";

/**
 * The line under the header, on every page: is the shop open, how do I get
 * there, how do I call. Those are the three things a phone visitor came for,
 * and the open badge used to sit a full screen down the home page (Kevin,
 * 23 Dec 2026).
 *
 * It scrolls away with the page. The header above it is the sticky part, and
 * a second sticky row would take a tenth of a phone screen for good.
 *
 * One row per shop that is open this season, with its buttons. A shop shut
 * for the winter gets words and no buttons: someone from that town needs to
 * know before they read any further, and a Directions button to a locked
 * door is worse than none. With every shop shut the bar is those words
 * alone, with the reopening day when the owner has named one.
 */
function Row({ location }: { location: Location }) {
  const state = useOpenState(location.hours);
  /*
    Before the browser clock answers, the shortest true thing: the day's
    hours. The long summary ("Open noon to 9pm, every day") wrapped to two
    lines on a phone and then snapped back to one when the live words came
    in, and everything under the bar jumped.
  */
  const span = uniformDailySpan(location.hours);
  const waiting = span
    ? `Open ${formatHour(span.open)} to ${formatHour(span.close)}`
    : location.hoursSummary;
  return (
    <div className="flex min-h-12 w-full items-center justify-between gap-4 md:w-auto md:justify-start md:gap-8">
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
          {state ? state.short : waiting}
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
  const shut = locations.filter(isClosedForSeason);
  if (locations.length === 0) return null;
  // No open row to sit under: the closed lines carry their own spacing.
  const alone = open.length === 0;
  return (
    <aside aria-label="Shop hours" className="border-b border-ink/10 bg-cream-dim">
      <div
        className={`mx-auto flex max-w-6xl flex-wrap items-center gap-x-10 px-5 ${
          alone ? "gap-y-1 py-3" : "justify-between"
        }`}
      >
        {open.map((l) => (
          <Row key={l.key} location={l} />
        ))}
        {/* Under the row on a phone, at the far end of it on a desktop. */}
        {shut.map((l) => (
          <p
            key={l.key}
            className={`w-full text-sm text-ink-soft md:w-auto ${
              alone ? "" : "-mt-1 pb-2 pl-4 md:mt-0 md:pb-0 md:pl-0"
            }`}
          >
            <span className="font-semibold text-ink">{l.name}</span>
            <span aria-hidden> · </span>
            <span className="sr-only">: </span>
            {/* Two pieces that each stay whole, so a narrow phone breaks the
                line between them and not in the middle of either. */}
            <span className="inline-block">
              {SEASON_CLOSED_LINE}
              {reopenLabel(l) ? "," : ""}
            </span>
            {reopenLabel(l) ? (
              <>
                {" "}
                <span className="inline-block">reopening {reopenLabel(l)}</span>
              </>
            ) : null}
          </p>
        ))}
      </div>
    </aside>
  );
}
