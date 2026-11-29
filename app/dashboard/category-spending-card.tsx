"use client";

import { useState } from "react";
import Link from "next/link";
import { Pie, PieChart } from "recharts";
import { PieChart as PieChartIcon, Plus } from "lucide-react";
import type { Category } from "@/generated/prisma/enums";
import { CurrencyAmount } from "@/components/currency-amount";
import {
  CATEGORY_PALETTE,
  EXPENSE_TEXT_CLASS,
  FOCUS_RING_CLASS,
  getCategoryMeta,
} from "@/lib/ui-labels";
import { useLocale } from "@/components/locale-provider";
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";

export type CategorySpendingRow = {
  category: Category;
  amount: number;
};

export function CategorySpendingCard({
  thisMonthRows,
  allTimeRows,
}: {
  thisMonthRows: CategorySpendingRow[];
  allTimeRows: CategorySpendingRow[];
}) {
  const { t } = useLocale();
  const s = t.dashboard.spendingCard;
  const [scope, setScope] = useState<"this-month" | "all">("this-month");

  const chartConfig: ChartConfig = Object.fromEntries(
    (
      Object.entries(CATEGORY_PALETTE) as [
        Category,
        (typeof CATEGORY_PALETTE)[Category],
      ][]
    ).map(([key, token]) => [
      key,
      {
        label: t.categories[key],
        theme: {
          light: token.lightHex,
          dark: token.darkHex,
        },
      },
    ]),
  );

  const activeRows = scope === "this-month" ? thisMonthRows : allTimeRows;
  const totalExpense = activeRows.reduce((sum, r) => sum + r.amount, 0);

  const enriched = activeRows.map((r) => {
    const meta = getCategoryMeta(r.category);
    const percent =
      totalExpense > 0 ? Math.round((r.amount / totalExpense) * 1000) / 10 : 0;
    return {
      category: r.category,
      label: t.categories[r.category],
      dotClass: meta.dotClass,
      fill: meta.chartColor,
      amount: r.amount,
      percent,
    };
  });

  const hasMultipleSlices = enriched.length > 1;

  // Nhãn kỳ thời gian đặt ngay tiêu đề, khớp với bộ lọc đang chọn
  const now = new Date();
  const monthYear = `${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
  const periodLabel =
    scope === "this-month"
      ? `${s.thisMonth} (${monthYear})`
      : t.transactions.filters.allTime;

  const tabClass = (active: boolean) =>
    `inline-flex h-9 cursor-pointer items-center justify-center rounded-md px-3 text-13 transition-colors ${FOCUS_RING_CLASS} ${
      active
        ? "bg-muted font-medium text-foreground"
        : "font-medium text-muted-foreground hover:text-foreground"
    }`;

  return (
    <section
      aria-labelledby="spending-by-category-heading"
      className="glass-card flex h-full flex-col gap-5 !p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="spending-by-category-heading"
            className="text-base font-semibold text-foreground"
          >
            {s.heading}
            <span
              className="ml-2 text-13 font-normal text-muted-foreground"
              suppressHydrationWarning
            >
              · {periodLabel}
            </span>
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{s.sub}</p>
        </div>

        <div
          role="tablist"
          aria-label={s.scopeAria}
          className="inline-flex rounded-lg border border-border p-0.5"
        >
          <button
            type="button"
            role="tab"
            data-slot="scope-tab"
            aria-selected={scope === "this-month"}
            onClick={() => setScope("this-month")}
            className={tabClass(scope === "this-month")}
          >
            {s.thisMonth}
          </button>
          <button
            type="button"
            role="tab"
            data-slot="scope-tab"
            aria-selected={scope === "all"}
            onClick={() => setScope("all")}
            className={tabClass(scope === "all")}
          >
            {s.allTime}
          </button>
        </div>
      </div>

      {enriched.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 py-10 text-center">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted-foreground">
            <PieChartIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-medium text-foreground">
            {scope === "this-month" ? s.emptyThisMonth : s.emptyAllTime}
          </p>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            {scope === "this-month" && allTimeRows.length > 0
              ? s.emptySwitchHint
              : s.emptyFirstHint}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {scope === "this-month" && allTimeRows.length > 0 && (
              <button
                type="button"
                data-slot="empty-action"
                onClick={() => setScope("all")}
                className={`inline-flex h-10 cursor-pointer items-center rounded-lg border border-border bg-card px-4 text-13 font-medium text-foreground hover:bg-muted ${FOCUS_RING_CLASS}`}
              >
                {s.viewAllTimeBtn}
              </button>
            )}
            <Link
              href="/transactions"
              className={`inline-flex h-10 items-center gap-1.5 rounded-lg bg-accent px-4 text-13 font-medium text-accent-foreground transition-colors hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{s.addTxBtn}</span>
            </Link>
          </div>
        </div>
      ) : (
        /* Hai cột: donut cố định 208px bên trái, bảng bên phải, cùng căn giữa theo chiều dọc */
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[13rem_minmax(0,1fr)]">
          <div className="relative mx-auto h-52 w-52 md:mx-0">
            <ChartContainer
              config={chartConfig}
              className="aspect-auto h-full w-full"
            >
              <PieChart margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
                <ChartTooltip
                  cursor={false}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0]?.payload as
                      | (typeof enriched)[number]
                      | undefined;
                    if (!item) return null;
                    return (
                      <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-sm">
                        <div className="flex items-center gap-2 font-medium text-popover-foreground">
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.dotClass}`}
                            style={{ backgroundColor: item.fill }}
                          />
                          <span>{item.label}</span>
                        </div>
                        <div className="mt-1.5 flex items-baseline justify-between gap-4">
                          <CurrencyAmount
                            amount={item.amount}
                            className={`font-medium ${EXPENSE_TEXT_CLASS}`}
                          />
                          <span className="text-muted-foreground tabular-nums">
                            {item.percent.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Pie
                  data={enriched}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={74}
                  outerRadius={100}
                  paddingAngle={hasMultipleSlices ? 0.6 : 0}
                  minAngle={hasMultipleSlices ? 3 : 0}
                  cornerRadius={2}
                  stroke="var(--card)"
                  strokeWidth={hasMultipleSlices ? 1.5 : 0}
                />
              </PieChart>
            </ChartContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
              <span className="text-xs text-muted-foreground">
                {s.totalExpenseCenter}
              </span>
              <CurrencyAmount
                amount={totalExpense}
                className="mt-0.5 text-base font-semibold text-foreground"
              />
            </div>
          </div>

          <div className="min-w-0 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                {scope === "this-month" ? s.captionThisMonth : s.captionAllTime}
              </caption>
              <thead>
                <tr className="h-10 border-b border-border text-13 font-medium text-muted-foreground">
                  <th scope="col" className="pr-3 font-medium">
                    {s.colCategory}
                  </th>
                  <th scope="col" className="px-3 text-right font-medium">
                    {s.colAmount}
                  </th>
                  <th scope="col" className="pl-3 text-right font-medium">
                    {s.colShare}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {enriched.map((item) => (
                  <tr
                    key={item.category}
                    className="h-10 transition-colors hover:bg-muted/50"
                  >
                    <td className="pr-3">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${item.dotClass}`}
                          style={{ backgroundColor: item.fill }}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </span>
                    </td>
                    <td className="px-3 text-right font-medium text-foreground">
                      <CurrencyAmount amount={item.amount} />
                    </td>
                    <td className="pl-3 text-right text-muted-foreground tabular-nums">
                      {item.percent.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
