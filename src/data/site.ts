/**
 * Every business fact lives here and nowhere else, so a correction is one edit.
 * Facts came from truenorthicecream.com, the Choose Marshall welcome article,
 * and each shop's Google Business profile (checked August 21, 2026). Anything
 * marked PLACEHOLDER is unconfirmed and is listed on the README's
 * before-launch checklist.
 */

export const site = {
  name: "True North Ice Cream",
  shortName: "True North",
  /** Their own words, from the current site. */
  tagline: "Happiness is homemade.",
  blurb:
    "Homemade ice cream made fresh daily in Marshall and Battle Creek, Michigan. Around thirty hand-scooped flavors at a time, soft serve, dairy-free options, ice cream cakes, and catering for weddings, birthdays, and everything between.",
  established: 2021,
  /** Canonical host. Their real domain, never the vercel.app one. */
  url: "https://truenorthicecream.com",
  email: "truenorthicecream@gmail.com",
  /** The catering line published on their catering page. */
  cateringPhone: "(517) 937-6299",
  cateringPhoneHref: "tel:+15179376299",
  social: {
    facebook: "https://www.facebook.com/Truenorthicecream",
    /** PLACEHOLDER: their site links Instagram but the handle is unconfirmed. */
    instagram: "https://www.instagram.com/",
    yelpMarshall: "https://www.yelp.com/biz/true-north-ice-cream-marshall",
    yelpBattleCreek: "https://www.yelp.com/biz/true-north-icecream-battle-creek",
  },
} as const;

export type Hours = { day: number; label: string; short: string; open: number; close: number };

function daily(open: number, close: number): Hours[] {
  return [
    { day: 0, label: "Sunday", short: "Sun", open, close },
    { day: 1, label: "Monday", short: "Mon", open, close },
    { day: 2, label: "Tuesday", short: "Tue", open, close },
    { day: 3, label: "Wednesday", short: "Wed", open, close },
    { day: 4, label: "Thursday", short: "Thu", open, close },
    { day: 5, label: "Friday", short: "Fri", open, close },
    { day: 6, label: "Saturday", short: "Sat", open, close },
  ];
}

export type Location = {
  key: "marshall" | "battlecreek";
  /** URL segment for the shop's own page. */
  slug: "marshall" | "battle-creek";
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  phoneHref: string;
  /** A short line of character for the location card. */
  note: string;
  /** What this shop in particular does, kept to confirmed facts. */
  offerings: string;
  /**
   * Hours are PER SHOP because they genuinely differ, the finding that shaped
   * this layout. Each shop's Google Business profile (Aug 21, 2026): Marshall
   * noon–9 daily, Battle Creek 2–9 daily. Their current site contradicts
   * itself, header "12–9", hero "2–9", because each number belongs to a
   * different store and the single-store-era template never split them. (The
   * Marshall profile also lists Friday as "12 AM–9 PM", a midnight typo that
   * third-party listings have been scraping verbatim.) Confirm both schedules
   * with the owners before launch; it is one edit, here.
   */
  hours: Hours[];
  /** The one-line version for cards and ledes. */
  hoursSummary: string;
  /**
   * Set while this shop is shut for the winter. Every surface that states
   * hours or an open/closed state reads it: the shop cards and their badge,
   * the shop page, the footer, the flavor boards (liveCase.ts), the hours
   * sentences on the home and contact pages, and the structured data in
   * layout.tsx. `hours` and `hoursSummary` stay as the in-season schedule,
   * so reopening in spring is deleting this one line.
   */
  closedForSeason?: boolean;
  /**
   * The day this shop reopens, "YYYY-MM-DD", once the owner has named one.
   * Two things follow from it. Every closed line adds the date ("Closed for
   * the season, reopening February 1"). And the closing ends by itself: from
   * that morning (shop time) isClosedForSeason answers false and the hours,
   * the open clock and the board all come back, with nobody having to
   * remember to delete a line on the day. Leave it off while no date is
   * known, and the shop stays closed until closedForSeason is removed.
   */
  reopens?: string;
};

export const locations: Location[] = [
  {
    key: "marshall",
    slug: "marshall",
    name: "Marshall",
    street: "403 S Kalamazoo Ave",
    city: "Marshall",
    state: "MI",
    zip: "49068",
    phone: "(269) 781-7623",
    phoneHref: "tel:+12697817623",
    note: "The original shop, scooping since 2021.",
    offerings:
      "The full spread: the hand-scooped case, the soft serve machine, and the espresso bar, with a walk-up window and outdoor tables.",
    hours: daily(12, 21),
    hoursSummary: "Open noon to 9pm, every day",
    // Vaughn, 24 Dec 2026: Marshall is closed for the season too, and
    // reopens February 1.
    closedForSeason: true,
    reopens: "2027-02-01",
  },
  {
    key: "battlecreek",
    slug: "battle-creek",
    name: "Battle Creek",
    street: "928 W Columbia Ave",
    city: "Battle Creek",
    state: "MI",
    zip: "49015",
    phone: "(269) 224-6188",
    phoneHref: "tel:+12692246188",
    note: "Same ice cream, made the same way, closer to home.",
    offerings:
      "Hand-scooped flavors and waffle cones made fresh in the shop, with a deep dairy-free and sorbet lineup.",
    hours: daily(14, 21),
    hoursSummary: "Open 2 to 9pm, every day",
    // Kevin, 11 Nov 2026: Battle Creek is closed for the season.
    // Kevin, 26 Dec 2026: it reopens March 1.
    closedForSeason: true,
    reopens: "2027-03-01",
  },
];

/** The words every surface uses for a shop that is shut for the winter. */
export const SEASON_CLOSED_LINE = "Closed for the season";

/** Today's date where the shops are, "YYYY-MM-DD", whatever clock asks. */
export function shopDay(now: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Detroit",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/**
 * Is this shop shut for the winter on `day` ("YYYY-MM-DD")? Closed while the
 * flag is set, until the reopening day if one is named. Kept apart from
 * isClosedForSeason so the tests can ask about any day.
 */
export function closedOn(l: Location, day: string) {
  if (l.closedForSeason !== true) return false;
  return !(l.reopens && day >= l.reopens);
}

/** One argument on purpose: it is handed to filter(), which passes an index. */
export function isClosedForSeason(l: Location) {
  return closedOn(l, shopDay());
}

/** "February 1" for a closed shop with a reopening day, null without one. */
export function reopenLabel(l: Location): string | null {
  if (!l.reopens) return null;
  // Noon, so the printed day never slips across a time zone. The space is
  // a non-breaking one: in the narrow top line the "1" wrapped to a row of
  // its own.
  return new Date(l.reopens + "T12:00:00")
    .toLocaleDateString("en-US", { month: "long", day: "numeric" })
    .replace(" ", "\u00a0");
}

/**
 * The closed words for the middle of a sentence: "closed for the season",
 * or "closed for the season, reopening February 1". Never run this through
 * toLowerCase: it would take the capital off the month.
 */
export function seasonPhrase(l: Location) {
  const day = reopenLabel(l);
  const base = SEASON_CLOSED_LINE.toLowerCase();
  return day ? `${base}, reopening ${day}` : base;
}

/** The same words standing alone: "Closed for the season, reopening February 1". */
export function seasonLine(l: Location) {
  const phrase = seasonPhrase(l);
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

/** The one-line hours for cards, ledes and the footer: the season line while shut. */
export function hoursLine(l: Location) {
  return isClosedForSeason(l) ? seasonLine(l) : l.hoursSummary;
}

/** hoursLine for the middle of a sentence. */
export function hoursPhrase(l: Location) {
  return isClosedForSeason(l) ? seasonPhrase(l) : l.hoursSummary.toLowerCase();
}

/** The first shop that is open this season, other than `not`. */
export function openShop(not?: Location) {
  return locations.find((l) => !isClosedForSeason(l) && l.key !== not?.key);
}

/**
 * The both-shops hours sentence while a shop is shut for the season, built
 * from the same facts as the cards: "Marshall is open noon to 9pm, every
 * day. Battle Creek is closed for the season." A closed shop with a date
 * says it: "Marshall is closed for the season and reopens February 1."
 * Null while every shop is open, so the home and contact pages keep their
 * own hand-written line.
 */
export function seasonSentence(): string | null {
  const shut = locations.filter(isClosedForSeason);
  if (shut.length === 0) return null;
  const open = locations.filter((l) => !isClosedForSeason(l));
  const lines = [
    ...open.map((l) => `${l.name} is ${l.hoursSummary.toLowerCase()}.`),
    ...shut.map((l) => {
      const day = reopenLabel(l);
      const closed = SEASON_CLOSED_LINE.toLowerCase();
      return day ? `${l.name} is ${closed} and reopens ${day}.` : `${l.name} is ${closed}.`;
    }),
  ];
  return lines.join(" ");
}

/*
  ORDERING IS BUILT AND OFF.

  /order and /api/order work end to end (see the README), but the demo does
  not show them: an order button in front of the owner promises a service
  nobody has switched on yet, and "it does not really send" is the wrong
  sentence to say in a pitch. Flip this to true the day ORDER_TO is set and
  the owners want it - every entry point reads this one flag.
*/
export const ORDERING_LIVE = false;

export function locationBySlug(slug: string) {
  return locations.find((l) => l.slug === slug);
}

/*
  Every link into a shop goes through these, so the URL contracts live in one
  place: the /order?at= param is the SLUG (OrderForm matches on slug, a bare
  l.key would silently preselect the wrong shop for Battle Creek), and the
  #case / #menu anchors must match the section ids LocationPage renders.
*/
export function shopHref(l: Location) {
  return `/${l.slug}`;
}
export function orderHref(l: Location) {
  return `/order?at=${l.slug}`;
}
/** Section ids on the shop pages; LocationPage renders these, links target them. */
export const shopAnchors = { case: "case", menu: "menu" } as const;
export function shopCaseHref(l: Location) {
  return `${shopHref(l)}#${shopAnchors.case}`;
}
export function shopMenuHref(l: Location) {
  return `${shopHref(l)}#${shopAnchors.menu}`;
}

export function fullAddress(l: Location) {
  return `${l.street}, ${l.city}, ${l.state} ${l.zip}`;
}

/*
  Directions by ADDRESS, never a search for the name. A name search opens
  whatever listing Google ranks nearest, which is somebody else the day a
  listing is missing or renamed (it happened on another build, Dec 2026).
  The address alone always lands on the building.
*/
export function mapsUrl(l: Location) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    fullAddress(l),
  )}`;
}

export function mapsEmbedUrl(l: Location) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress(l))}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
}

export function formatHour(h: number) {
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}${suffix}`;
}
