"use client";

import { useState } from "react";
import Link from "next/link";
import { Pie, PieChart } from "recharts";
import { PieChart as PieChartIcon, Plus } from "lucide-react";
import type { Category } from "@/generated/prisma/enums";
import { CurrencyAmount } from "@/components/currency-amount";
import { formatVND } from "@/lib/finance";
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
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);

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

  const enriched = activeRows.map((r, index) => {
    const meta = getCategoryMeta(r.category);
    const percent =
      totalExpense > 0 ? Math.round((r.amount / totalExpense) * 1000) / 10 : 0;
    return {
      rank: index + 1,
      category: r.category,
      label: t.categories[r.category],
      dotClass: meta.dotClass,
      fill: meta.chartColor,
      amount: r.amount,
      percent,
    };
  });

  const hasMultipleSlices = enriched.length > 1;
  const topSlice = enriched[0];

  // Chuỗi mô tả bằng chữ cho trình đọc màn hình & người mù màu
  const chartTextSummary = enriched
    .map(
      (item) =>
        `${item.rank}. ${item.label}: ${formatVND(item.amount)} (${item.percent.toFixed(1)}%)`,
    )
    .join("; ");

  // Nhãn kỳ thời gian đặt ngay tiêu đề, khớp với bộ lọc đang chọn
  const now = new Date();
  const monthYear = `${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
  const periodLabel =
    scope === "this-month"
      ? `${s.thisMonth} (${monthYear})`
      : t.transactions.filters.allTime;

  const tabClass = (active: boolean) =>
    `inline-flex h-9 cursor-pointer items-center justify-center rounded-md px-3 text-13 transition-colors duration-150 ${FOCUS_RING_CLASS} ${
      active
        ? "bg-accent-soft font-semibold text-accent"
        : "font-medium text-muted-foreground hover:text-foreground"
    }`;

  return (
    <section
      aria-labelledby="spending-by-category-heading"
      className="flex h-full flex-col gap-5 rounded-xl border border-border bg-surface p-5 shadow-card"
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
          <p className="mt-1 text-xs text-muted-foreground">{s.sub}</p>
        </div>

        <div
          role="tablist"
          aria-label={s.scopeAria}
          className="inline-flex rounded-lg border border-border p-1"
        >
          <button
            type="button"
            role="tab"
            data-slot="scope-tab"
            aria-selected={scope === "this-month"}
            onClick={() => {
              setScope("this-month");
              setActiveCategory(null);
            }}
            className={tabClass(scope === "this-month")}
          >
            {s.thisMonth}
          </button>
          <button
            type="button"
            role="tab"
            data-slot="scope-tab"
            aria-selected={scope === "all"}
            onClick={() => {
              setScope("all");
              setActiveCategory(null);
            }}
            className={tabClass(scope === "all")}
          >
            {s.allTime}
          </button>
        </div>
      </div>

      {enriched.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 py-10 text-center">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground">
            <PieChartIcon className="h-[18px] w-[18px]" aria-hidden="true" />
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
                className={`inline-flex h-10 cursor-pointer items-center rounded-lg border border-border bg-surface px-4 text-13 font-medium text-foreground hover:bg-surface-2 ${FOCUS_RING_CLASS}`}
              >
                {s.viewAllTimeBtn}
              </button>
            )}
            <Link
              href="/transactions"
              className={`inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-13 font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{s.addTxBtn}</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[212px_minmax(0,1fr)]">
            <div
              role="img"
              aria-label={`${s.chartAriaPrefix}: ${chartTextSummary}`}
              className="relative mx-auto h-[212px] w-[212px] shrink-0 md:mx-0"
            >
              <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center px-6 text-center">
                <span className="text-xs text-muted-foreground">
                  {s.totalExpenseCenter}
                </span>
                <CurrencyAmount
                  amount={totalExpense}
                  className="mt-1 text-sm font-semibold text-foreground"
                />
              </div>

              <ChartContainer
                config={chartConfig}
                initialDimension={{ width: 212, height: 212 }}
                className="relative z-10 !aspect-square h-[212px] w-[212px]"
              >
                <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                  <ChartTooltip
                    cursor={false}
                    wrapperStyle={{ zIndex: 20, outline: "none" }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const item = payload[0]?.payload as
                        | (typeof enriched)[number]
                        | undefined;
                      if (!item) return null;
                      return (
                        <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-sm">
                          <div className="flex items-center gap-2 font-medium text-foreground">
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${item.dotClass}`}
                              style={{ backgroundColor: item.fill }}
                              aria-hidden="true"
                            />
                            <span>
                              {item.rank}. {item.label}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-baseline justify-between gap-4 tabular-nums">
                            <CurrencyAmount
                              amount={item.amount}
                              className={`font-semibold ${EXPENSE_TEXT_CLASS}`}
                            />
                            <span className="font-medium text-muted-foreground">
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
                    startAngle={90}
                    endAngle={-270}
                    innerRadius={72}
                    outerRadius={98}
                    paddingAngle={hasMultipleSlices ? 0.6 : 0}
                    minAngle={hasMultipleSlices ? 3 : 0}
                    cornerRadius={2}
                    stroke="var(--surface)"
                    strokeWidth={hasMultipleSlices ? 1.5 : 0}
                    onMouseEnter={(_, index) =>
                      setActiveCategory(enriched[index]?.category ?? null)
                    }
                    onMouseLeave={() => setActiveCategory(null)}
                  />
                </PieChart>
              </ChartContainer>
            </div>

            <div className="min-w-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">
                  {scope === "this-month"
                    ? s.captionThisMonth
                    : s.captionAllTime}
                </caption>
                <thead>
                  <tr className="h-10 border-b border-border bg-surface-2 text-13 font-medium text-muted-foreground">
                    <th scope="col" className="pr-3 pl-2 font-medium">
                      {s.colCategory}
                    </th>
                    <th scope="col" className="px-3 text-right font-medium">
                      {s.colAmount}
                    </th>
                    <th scope="col" className="pr-2 pl-3 text-right font-medium">
                      {s.colShare}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {enriched.map((item) => {
                    const isHighlighted = activeCategory === item.category;
                    return (
                      <tr
                        key={item.category}
                        onMouseEnter={() => setActiveCategory(item.category)}
                        onMouseLeave={() => setActiveCategory(null)}
                        className={`h-10 transition-colors duration-150 ${
                          isHighlighted ? "bg-accent-soft" : "hover:bg-surface-2"
                        }`}
                      >
                        <td className="pr-3 pl-2">
                          <span className="inline-flex items-center gap-2">
                            <span className="w-4 text-xs text-muted-foreground tabular-nums">
                              {item.rank}.
                            </span>
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${item.dotClass}`}
                              style={{ backgroundColor: item.fill }}
                              aria-hidden="true"
                            />
                            <span
                              className={
                                isHighlighted
                                  ? "font-medium text-foreground"
                                  : undefined
                              }
                            >
                              {item.label}
                            </span>
                          </span>
                        </td>
                        <td className="px-3 text-right font-medium text-foreground">
                          <CurrencyAmount
                            amount={item.amount}
                            className="justify-end"
                          />
                        </td>
                        <td className="pr-2 pl-3 text-right text-muted-foreground tabular-nums">
                          {item.percent.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Chú giải bằng chữ tóm tắt danh mục lớn nhất để không phụ thuộc màu sắc */}
          {topSlice && (
            <p className="border-t border-border pt-3 text-xs text-muted-foreground">
              <span>{s.topCategoryPrefix}</span>{" "}
              <strong className="font-medium text-foreground">
                {topSlice.label}
              </strong>{" "}
              <span aria-hidden="true">—</span>{" "}
              <CurrencyAmount
                amount={topSlice.amount}
                className="font-medium text-foreground"
              />{" "}
              <span className="tabular-nums">
                ({topSlice.percent.toFixed(1)}% {s.ofTotalSuffix})
              </span>
            </p>
          )}
        </div>
      )}
    </section>
  );
}
