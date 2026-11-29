import Link from "next/link";
import { ArrowRight, CheckCircle2, Plus, Sparkles } from "lucide-react";
import type { Priority } from "@/generated/prisma/enums";
import { CurrencyAmount } from "@/components/currency-amount";
import { requireUser } from "@/lib/dal";
import { getDateRange, wishlistProgress } from "@/lib/finance";
import { getDict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { prisma } from "@/lib/prisma";
import {
  EXPENSE_TEXT_CLASS,
  FOCUS_RING_CLASS,
  INCOME_TEXT_CLASS,
  getPriorityMeta,
} from "@/lib/ui-labels";
import { CategorySpendingCard } from "./category-spending-card";
import { FinanceCalendar } from "./finance-calendar";

// đọc CSDL mỗi lần có request, không đóng băng lúc build
export const dynamic = "force-dynamic";

const PRIORITY_RANK: Record<Priority, number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
};

export default async function DashboardPage() {
  const [user, locale] = await Promise.all([requireUser(), getLocale()]);
  const t = getDict(locale);
  const thisMonthRange = getDateRange("this-month");

  const [
    thu,
    chi,
    theoTatCa,
    theoThangNay,
    wishlistRows,
    lichGiaoDich,
    ghiChuLich,
  ] = await Promise.all([
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { type: "INCOME", userId: user.id },
    }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { type: "EXPENSE", userId: user.id },
    }),
    prisma.transaction.groupBy({
      by: ["category"],
      _sum: { amount: true },
      where: { type: "EXPENSE", userId: user.id },
      orderBy: { _sum: { amount: "desc" } },
    }),
    prisma.transaction.groupBy({
      by: ["category"],
      _sum: { amount: true },
      where: {
        type: "EXPENSE",
        userId: user.id,
        date: thisMonthRange,
      },
      orderBy: { _sum: { amount: "desc" } },
    }),
    prisma.wishlistItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        cost: true,
        priority: true,
      },
    }),
    prisma.transaction.findMany({
      where: { userId: user.id },
      orderBy: { date: "desc" },
      select: {
        date: true,
        type: true,
        amount: true,
        description: true,
      },
    }),
    prisma.calendarNote.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        dateISO: true,
        text: true,
        tag: true,
      },
    }),
  ]);

  const tongThu = thu._sum.amount ?? 0;
  const tongChi = chi._sum.amount ?? 0;
  const soDu = tongThu - tongChi;

  const allTimeSpending = theoTatCa.map((d) => ({
    category: d.category,
    amount: d._sum.amount ?? 0,
  }));

  const thisMonthSpending = theoThangNay.map((d) => ({
    category: d.category,
    amount: d._sum.amount ?? 0,
  }));

  const topWishlist = [...wishlistRows]
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
    .slice(0, 4);

  const calendarTxs = lichGiaoDich.map((tx) => ({
    dateISO: tx.date.toLocaleDateString("sv-SE", {
      timeZone: "Asia/Ho_Chi_Minh",
    }),
    type: tx.type,
    amount: tx.amount,
    description: tx.description,
  }));

  return (
    <main className="space-y-6 py-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            {t.dashboard.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.dashboard.subtitlePrefix} {user.name}.
          </p>
        </div>

        <Link
          href="/transactions"
          className={`inline-flex h-10 items-center gap-1.5 rounded-lg bg-accent px-4 text-13 font-medium text-accent-foreground transition-colors hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t.dashboard.newTxButton}</span>
        </Link>
      </div>

      {/* Hàng 1 — 3 thẻ số liệu (cộng dồn toàn bộ thời gian) */}
      <section
        aria-label={t.dashboard.kpiAria}
        className="grid grid-cols-1 gap-6 md:grid-cols-12"
      >
        <div className="glass-card !p-5 md:col-span-4">
          <p className="text-13 font-medium text-muted-foreground">
            {t.dashboard.currentBalance}
          </p>
          <p className="text-xs text-muted-foreground">
            {t.transactions.filters.allTime}
          </p>
          <p className="mt-3 text-2xl font-semibold text-foreground">
            <CurrencyAmount amount={soDu} />
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {t.dashboard.balanceHint}
          </p>
        </div>

        <div className="glass-card !p-5 md:col-span-4">
          <p className="text-13 font-medium text-muted-foreground">
            {t.dashboard.totalIncome}
          </p>
          <p className="text-xs text-muted-foreground">
            {t.transactions.filters.allTime}
          </p>
          <p className={`mt-3 text-2xl font-semibold ${INCOME_TEXT_CLASS}`}>
            <CurrencyAmount amount={tongThu} showPlus />
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {t.dashboard.incomeHint}
          </p>
        </div>

        <div className="glass-card !p-5 md:col-span-4">
          <p className="text-13 font-medium text-muted-foreground">
            {t.dashboard.totalExpense}
          </p>
          <p className="text-xs text-muted-foreground">
            {t.transactions.filters.allTime}
          </p>
          <p className={`mt-3 text-2xl font-semibold ${EXPENSE_TEXT_CLASS}`}>
            <CurrencyAmount amount={tongChi > 0 ? -tongChi : 0} />
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {t.dashboard.expenseHint}
          </p>
        </div>
      </section>

      {/* Hàng 2 — 2 cột (7 / 5): Chi tiêu theo danh mục & Tiến độ Wishlist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CategorySpendingCard
            thisMonthRows={thisMonthSpending}
            allTimeRows={allTimeSpending}
          />
        </div>

        <section
          aria-labelledby="wishlist-progress-heading"
          className="glass-card flex flex-col gap-4 !p-5 lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="wishlist-progress-heading"
                className="text-base font-semibold text-foreground"
              >
                {t.dashboard.wishlistHeading}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t.dashboard.wishlistSub}
              </p>
            </div>

            <Link
              href="/wishlist"
              className={`-mr-2 inline-flex min-h-9 shrink-0 items-center gap-1 rounded-md px-2 text-13 font-medium text-accent-ink hover:bg-muted hover:underline ${FOCUS_RING_CLASS}`}
            >
              <span>{t.dashboard.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {topWishlist.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 py-10 text-center">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted-foreground">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-medium text-foreground">
                {t.dashboard.emptyWishlistTitle}
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                {t.dashboard.emptyWishlistDesc}
              </p>
              <Link
                href="/wishlist"
                className={`mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg bg-accent px-4 text-13 font-medium text-accent-foreground transition-colors hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.dashboard.addGoalButton}</span>
              </Link>
            </div>
          ) : (
            <ul className="flex-1 divide-y divide-border">
              {topWishlist.map((item) => {
                const progress = wishlistProgress(soDu, item.cost);
                const priorityMeta = getPriorityMeta(item.priority);
                const reached = progress >= 100;

                return (
                  <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p
                          className="truncate text-sm font-medium text-foreground"
                          title={item.name}
                        >
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {t.dashboard.targetPrefix}{" "}
                          <CurrencyAmount
                            amount={item.cost}
                            className="font-medium text-foreground"
                          />
                        </p>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${priorityMeta.dotClass}`}
                        />
                        {t.priorities[item.priority]}
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          {reached ? (
                            <>
                              <CheckCircle2
                                className="h-3.5 w-3.5 text-accent-ink"
                                aria-hidden="true"
                              />
                              <span className="font-medium text-accent-ink">
                                {t.dashboard.readyToBuy}
                              </span>
                            </>
                          ) : (
                            <span>{t.dashboard.savingProgress}</span>
                          )}
                        </span>
                        <span className="font-medium text-foreground tabular-nums">
                          {progress}%
                        </span>
                      </div>

                      <div
                        role="progressbar"
                        aria-valuenow={progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${t.dashboard.progressAriaPrefix} ${item.name}`}
                        className="h-1.5 w-full overflow-hidden rounded-[3px] bg-border"
                      >
                        <div
                          className="h-full rounded-[3px] bg-accent transition-all duration-300 dark:bg-accent-ink"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {wishlistRows.length > 4 && (
            <p className="text-right text-xs text-muted-foreground">
              {t.dashboard.showingPrefix} {wishlistRows.length}{" "}
              {t.dashboard.showingMiddle}{" "}
              <Link
                href="/wishlist"
                className="font-medium text-accent-ink hover:underline"
              >
                {t.dashboard.viewAllArrow}
              </Link>
            </p>
          )}
        </section>
      </div>

      {/* Hàng 3 — Lịch trình & Ghi chú */}
      <FinanceCalendar
        transactions={calendarTxs}
        initialNotes={ghiChuLich}
      />
    </main>
  );
}
