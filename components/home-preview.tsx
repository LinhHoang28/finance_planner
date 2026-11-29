import type { Dictionary } from "@/lib/i18n";

const SAMPLE_CATEGORIES = [
  { key: "FOOD", percent: 36, barClass: "bg-cat-food" },
  { key: "BILLS", percent: 28, barClass: "bg-cat-bills" },
  { key: "SHOPPING", percent: 21, barClass: "bg-cat-shopping" },
  { key: "TRANSPORT", percent: 15, barClass: "bg-cat-transport" },
] as const;

export function HomePreview({ t }: { t: Dictionary }) {
  const p = t.home.preview;

  return (
    <div aria-hidden="true" className="hidden lg:flex lg:justify-end">
      <div className="w-full max-w-[520px] rounded-xl border border-border bg-surface p-6 shadow-card">
        <p className="text-13 text-muted-foreground tabular-nums">{p.month}</p>

        <div className="mt-3">
          <p className="text-13 text-muted-foreground">{p.balanceLabel}</p>
          <p className="mt-1 flex items-baseline gap-1 text-2xl font-semibold text-foreground tabular-nums">
            <span>16.146.000</span>
            <span className="text-base font-normal text-muted-foreground">
              ₫
            </span>
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-13">
            <span className="text-muted-foreground">{p.incomeLabel} </span>
            <span className="font-medium text-income tabular-nums">
              +33.350.000₫
            </span>
          </div>
          <div className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-13">
            <span className="text-muted-foreground">{p.expenseLabel} </span>
            <span className="font-medium text-expense tabular-nums">
              −17.204.000₫
            </span>
          </div>
        </div>

        <div className="my-5 h-px bg-border" />

        <div className="space-y-3">
          {SAMPLE_CATEGORIES.map(({ key, percent, barClass }) => (
            <div
              key={key}
              className="grid grid-cols-[112px_1fr_40px] items-center gap-3 text-13"
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <span className={`h-2 w-2 shrink-0 rounded-full ${barClass}`} />
                <span className="truncate text-foreground">
                  {t.categories[key]}
                </span>
              </span>

              <div className="h-1.5 w-full overflow-hidden rounded-[3px] bg-surface-2">
                <div
                  className={`h-full rounded-[3px] ${barClass}`}
                  style={{ width: `${percent}%` }}
                />
              </div>

              <span className="text-right text-muted-foreground tabular-nums">
                {percent}%
              </span>
            </div>
          ))}
        </div>

        <p className="mt-5 text-xs text-muted-foreground">{p.caption}</p>
      </div>
    </div>
  );
}
