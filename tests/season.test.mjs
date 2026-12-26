/*
  A shop's winter closing (site.ts). The flag closes it; a reopening day,
  when the owner has named one, puts the date in every closed line and ends
  the closing by itself that morning.
*/
import test from "node:test";
import assert from "node:assert/strict";
import { load } from "./_load.mjs";

const site = load("src/data/site.ts");
const shop = (extra = {}) => ({ name: "Marshall", hoursSummary: "Open noon to 9pm, every day", ...extra });

test("a closed shop with a reopening day is closed up to the day before", () => {
  const l = shop({ closedForSeason: true, reopens: "2027-02-01" });
  assert.equal(site.closedOn(l, "2026-12-24"), true);
  assert.equal(site.closedOn(l, "2027-01-31"), true);
  assert.equal(site.closedOn(l, "2027-02-01"), false);
  assert.equal(site.closedOn(l, "2027-06-15"), false);
});

test("a closed shop with no day stays closed, and an open shop is never closed", () => {
  assert.equal(site.closedOn(shop({ closedForSeason: true }), "2027-06-15"), true);
  assert.equal(site.closedOn(shop(), "2026-12-24"), false);
  assert.equal(site.closedOn(shop({ reopens: "2027-02-01" }), "2026-12-24"), false);
});

test("the shop's day is Michigan's, whatever clock asks", () => {
  // 04:30 UTC on Feb 1 is still Jan 31 in Michigan; 05:00 UTC is midnight.
  assert.equal(site.shopDay(new Date("2027-02-01T04:30:00Z")), "2027-01-31");
  assert.equal(site.shopDay(new Date("2027-02-01T05:00:00Z")), "2027-02-01");
});

test("the closed words carry the day, with the month still capitalised", () => {
  const dated = shop({ closedForSeason: true, reopens: "2027-02-01" });
  assert.equal(site.reopenLabel(dated), "February\u00a01");
  assert.equal(site.seasonLine(dated), "Closed for the season, reopening February\u00a01");
  assert.equal(site.seasonPhrase(dated), "closed for the season, reopening February\u00a01");
  const undated = shop({ closedForSeason: true });
  assert.equal(site.reopenLabel(undated), null);
  assert.equal(site.seasonLine(undated), "Closed for the season");
});

test("the real shops today: Marshall carries February 1, Battle Creek March 1", () => {
  const [marshall, battleCreek] = site.locations;
  assert.equal(marshall.closedForSeason, true);
  assert.equal(marshall.reopens, "2027-02-01");
  assert.equal(battleCreek.closedForSeason, true);
  assert.equal(battleCreek.reopens, "2027-03-01");
  assert.equal(site.seasonLine(battleCreek), "Closed for the season, reopening March\u00a01");
});

test("February: Marshall is open again while Battle Creek is still closed", () => {
  const [marshall, battleCreek] = site.locations;
  assert.equal(site.closedOn(marshall, "2027-02-01"), false);
  assert.equal(site.closedOn(battleCreek, "2027-02-01"), true);
  assert.equal(site.closedOn(battleCreek, "2027-02-28"), true);
  assert.equal(site.closedOn(battleCreek, "2027-03-01"), false);
});
