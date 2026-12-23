import Link from "next/link";
import { boardColumnSplit } from "@/data/shops";
import type { Board } from "@/data/flavors";
import type { Location } from "@/data/site";

/*
  One tint per board, the same fills the home cards use for their flavor
  chips, so ink text on each was already measured (globals.css).
*/
const TINT: Record<string, string> = {
  handscooped: "bg-scoop",
  softserve: "bg-north/15",
  dairyfree: "bg-mint/70",
  adult: "bg-blush",
};

/**
 * A shop's case as names only, for the shop page. The page used to print the
 * full board, every description included, and ran thirteen phone screens
 * with the hours and the menu buried under it (Kevin, 23 Dec 2026). The
 * names are all still here, which is what someone chasing a flavor scans
 * for; the descriptions and the allergen marks live on the full board, one
 * button away.
 */
export default function FlavorBoardSummary({
  boards,
  location,
}: {
  boards: Board[];
  location: Location;
}) {
  const filled = boards.filter((b) => b.flavors.length > 0);
  if (filled.length === 0) return null;
  const split = boardColumnSplit(filled);
  const columns = [filled.slice(0, split), filled.slice(split)].filter((c) => c.length > 0);

  return (
    <div className="rounded-[--radius-panel] bg-white p-6 text-ink md:p-8">
      <div className="grid items-start gap-8 md:grid-cols-2">
        {columns.map((col, c) => (
          <div key={c} className="grid gap-8">
            {col.map((b) => (
              <div key={b.key}>
                <h3 className="flex flex-wrap items-baseline gap-x-3 font-[family-name:var(--font-display)] text-xl font-bold">
                  {b.title}
                  <span className="font-[family-name:var(--font-sans)] text-sm font-medium text-ink-soft">
                    {b.flavors.length} {b.flavors.length === 1 ? "flavor" : "flavors"}
                  </span>
                </h3>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {b.flavors.map((f) => (
                    <li
                      key={f.name}
                      className={`rounded-full px-3 py-1 text-sm font-medium text-ink ${
                        TINT[b.key] ?? TINT.handscooped
                      }`}
                    >
                      {f.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-6">
        <p className="text-ink-soft">
          What goes into each one, and which carry nuts or gluten, is on the full board.
        </p>
        <Link href={`/flavors?at=${location.slug}`} className="btn-primary text-sm">
          The full {location.name} board
        </Link>
      </div>
    </div>
  );
}
