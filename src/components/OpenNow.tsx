"use client";

import { useEffect, useState } from "react";
import {
  SEASON_CLOSED_LINE,
  seasonLine,
  formatHour,
  isClosedForSeason,
  type Hours,
  type Location,
} from "@/data/site";

/**
 * Live open/closed state for one shop's hours, computed in America/Detroit so
 * it is correct for a visitor in any timezone. The two shops keep different
 * hours (Marshall from noon, Battle Creek from 2), so there is deliberately no
 * location-less version, every caller says which shop it means. Returns null
 * until mounted to avoid a hydration mismatch between server and client
 * clocks; callers render a placeholder for that beat.
 */
export function useOpenState(hours: readonly Hours[]) {
  /* `short` is the same fact without the lead word, for the status line
     under the header, where the shop name and the dot already say it. */
  const [state, setState] = useState<{ open: boolean; text: string; short: string } | null>(
    null,
  );

  useEffect(() => {
    function compute() {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Detroit",
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        hour12: false,
      }).formatToParts(new Date());

      const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
      const dayMap: Record<string, number> = {
        Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
      };
      const day = dayMap[get("weekday")] ?? 0;
      const now = Number(get("hour")) + Number(get("minute")) / 60;

      const today = hours.find((h) => h.day === day);
      if (today && now >= today.open && now < today.close) {
        setState({
          open: true,
          text: `Open now until ${formatHour(today.close)}`,
          short: `Open until ${formatHour(today.close)}`,
        });
        return;
      }

      // Find the next opening, scanning forward up to a week.
      for (let i = 0; i < 8; i++) {
        const d = (day + i) % 7;
        const slot = hours.find((h) => h.day === d);
        if (!slot) continue;
        if (i === 0 && now >= slot.open) continue;
        const when =
          i === 0
            ? `today at ${formatHour(slot.open)}`
            : i === 1
              ? `tomorrow at ${formatHour(slot.open)}`
              : `${slot.label} at ${formatHour(slot.open)}`;
        setState({ open: false, text: `Closed. Opens ${when}`, short: `Opens ${when}` });
        return;
      }
    }

    compute();
    const id = setInterval(compute, 60_000);
    return () => clearInterval(id);
  }, [hours]);

  return state;
}

/** The pulsing status dot, shared by the badge and the shop bar. */
export function StatusDot({ open }: { open: boolean }) {
  const dot = open ? "bg-emerald-500" : "bg-cherry";
  return (
    <span className="relative flex h-2 w-2 shrink-0">
      {open && (
        <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${dot} opacity-60`} />
      )}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${dot}`} />
    </span>
  );
}

export default function OpenNow({
  location,
  label,
  tone = "dark",
  pill = false,
}: {
  location: Location;
  /** Optional prefix, e.g. the shop name when two badges sit together. */
  label?: string;
  tone?: "dark" | "light";
  /** Colored capsule, pjs-style, for sitting beside a shop's name. */
  pill?: boolean;
}) {
  const state = useOpenState(location.hours);
  /*
    Shut for the winter (site.ts closedForSeason): the daily clock is wrong
    for months, so the badge says the season line and never "Opens tomorrow
    at 2pm". The pill keeps the short line; the row has room for the
    reopening day when the owner has named one.
  */
  const seasonShut = isClosedForSeason(location);

  if (pill && seasonShut) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-cherry/12 px-3 py-1 text-xs font-semibold text-cherry-deep">
        <StatusDot open={false} />
        {SEASON_CLOSED_LINE}
      </span>
    );
  }

  if (pill) {
    const shut = state ? !state.open : false;
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
          !state
            ? "bg-cream-dim text-ink-soft"
            : shut
              ? "bg-cherry/12 text-cherry-deep"
              : "bg-mint/35 text-ink"
        }`}
      >
        {state ? <StatusDot open={state.open} /> : null}
        {state ? state.text : location.hoursSummary}
      </span>
    );
  }

  const text = tone === "light" ? "text-cream/80" : "text-ink/70";
  const labelPart = label ? (
    <>
      <span className={tone === "light" ? "font-semibold text-cream" : "font-semibold text-ink"}>
        {label}
      </span>
      <span aria-hidden>·</span>
    </>
  ) : null;

  if (seasonShut) {
    return (
      <span className={`inline-flex items-center gap-2 text-sm font-medium ${text}`}>
        <StatusDot open={false} />
        {labelPart}
        {seasonLine(location)}
      </span>
    );
  }

  /*
    Pre-hydration and no-JS: real text, never an empty box. The shop's name
    and standing hours are static facts, only the live open/closed state
    waits for the client clock. This span is the server-rendered HTML, so it
    is also what crawlers and screen readers get on first read.
  */
  if (!state) {
    return (
      <span className={`inline-flex items-center gap-2 text-sm font-medium ${text}`}>
        <span className="inline-flex h-2 w-2 rounded-full bg-current opacity-30" aria-hidden />
        {labelPart}
        {location.hoursSummary}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 text-sm font-medium ${text}`}>
      <StatusDot open={state.open} />
      {labelPart}
      {state.text}
    </span>
  );
}
