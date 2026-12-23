import Link from "next/link";
import Reveal from "@/components/Reveal";
import { isClosedForSeason, locations, type Location } from "@/data/site";

/**
 * The "which shop is mine?" row that opens /menu: a few words saying what
 * the buttons are, then one button per shop. `href` and `label` are
 * functions of the shop so a page keeps its own destination and wording.
 *
 * It used to be two bare buttons, "Just Marshall's counter" and "Just Battle
 * Creek's counter", and a first-time reader stopped on them: counter of
 * what? (Kevin's walkthrough, 23 Dec 2026.) The lead line answers that.
 *
 * Only shops open this season are offered, and the row needs two of them to
 * mean anything. With one shop open the page below it already is that
 * shop's menu, so the row is left out.
 */
export default function ShopEntryLinks({
  lead,
  href,
  label,
}: {
  lead: string;
  href: (l: Location) => string;
  label: (l: Location) => string;
}) {
  const open = locations.filter((l) => !isClosedForSeason(l));
  if (open.length < 2) return null;
  return (
    <Reveal>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <p className="text-sm font-medium text-ink-soft">{lead}</p>
        {open.map((l) => (
          <Link key={l.key} href={href(l)} className="btn-secondary !px-5 !py-2.5 text-sm">
            {label(l)}
          </Link>
        ))}
      </div>
    </Reveal>
  );
}
