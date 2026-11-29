"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, RotateCcw } from "lucide-react";
import { Category } from "@/generated/prisma/enums";
import type { Filters } from "@/lib/validation";
import { useLocale } from "@/components/locale-provider";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";

export function TransactionFilters(f: Filters) {
  const router = useRouter();
  const params = useSearchParams();
  const { t } = useLocale();
  const flt = t.transactions.filters;

  function pick(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value === "ALL") next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    router.replace(qs ? `/transactions?${qs}` : "/transactions");
  }

  const hasCustomFilter =
    f.range !== "this-month" || Boolean(f.type) || Boolean(f.category);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="grid gap-2">
          <label
            htmlFor="filter-range"
            className="text-13 font-medium text-foreground"
          >
            {flt.rangeLabel}
          </label>
          <div className="relative">
            <select
              id="filter-range"
              aria-label={flt.rangeAria}
              value={f.range}
              onChange={(e) => pick("range", e.target.value)}
              className="h-10 w-full appearance-none rounded-md pr-9"
            >
              <option value="this-month">{flt.thisMonth}</option>
              <option value="last-month">{flt.lastMonth}</option>
              <option value="all">{flt.allTime}</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
        </div>

        <div className="grid gap-2">
          <label
            htmlFor="filter-type"
            className="text-13 font-medium text-foreground"
          >
            {flt.typeLabel}
          </label>
          <div className="relative">
            <select
              id="filter-type"
              aria-label={flt.typeAria}
              value={f.type ?? "ALL"}
              onChange={(e) => pick("type", e.target.value)}
              className="h-10 w-full appearance-none rounded-md pr-9"
            >
              <option value="ALL">{flt.bothTypes}</option>
              <option value="INCOME">{flt.incomeOnly}</option>
              <option value="EXPENSE">{flt.expenseOnly}</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
        </div>

        <div className="grid gap-2">
          <label
            htmlFor="filter-category"
            className="text-13 font-medium text-foreground"
          >
            {flt.categoryLabel}
          </label>
          <div className="relative">
            <select
              id="filter-category"
              aria-label={flt.categoryAria}
              value={f.category ?? "ALL"}
              onChange={(e) => pick("category", e.target.value)}
              className="h-10 w-full appearance-none rounded-md pr-9"
            >
              <option value="ALL">{flt.allCategories}</option>
              {Object.values(Category).map((c) => (
                <option key={c} value={c}>
                  {t.categories[c]}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
        </div>
      </div>

      {hasCustomFilter && (
        <div className="flex justify-end">
          <button
            type="button"
            data-slot="reset-filter"
            onClick={() => router.replace("/transactions")}
            className={`-mr-2 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-13 font-medium text-accent transition-colors duration-150 hover:bg-surface-2 hover:underline ${FOCUS_RING_CLASS}`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{flt.resetDefault}</span>
          </button>
        </div>
      )}
    </div>
  );
}
