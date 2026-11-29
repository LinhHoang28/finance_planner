import { prisma } from "@/lib/prisma";
import { CurrencyAmount } from "@/components/currency-amount";
import { requireUser } from "@/lib/dal";
import { getDateRange } from "@/lib/finance";
import { getDict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { transactionFilterSchema } from "@/lib/validation";
import { EXPENSE_TEXT_CLASS, INCOME_TEXT_CLASS } from "@/lib/ui-labels";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TransactionForm } from "./transaction-form";
import { TransactionFilters } from "./transaction-filters";
import { TransactionItems } from "./transaction-items";

export default async function TransactionsPage({
  searchParams,
}: PageProps<"/transactions">) {
  // chưa đăng nhập → requireUser chuyển tới /login
  const [user, locale] = await Promise.all([requireUser(), getLocale()]);
  const t = getDict(locale);

  const filter = transactionFilterSchema
    .catch({ range: "this-month" })
    .parse(await searchParams);

  const rows = await prisma.transaction.findMany({
    where: {
      userId: user.id, // chỉ giao dịch của chính mình
      date: getDateRange(filter.range),
      type: filter.type,
      category: filter.category,
    },
    orderBy: { date: "desc" },
  });

  const filteredIncome = rows.reduce(
    (sum, row) => (row.type === "INCOME" ? sum + row.amount : sum),
    0,
  );
  const filteredExpense = rows.reduce(
    (sum, row) => (row.type === "EXPENSE" ? sum + row.amount : sum),
    0,
  );
  const items = rows.map((row) => ({
    id: row.id,
    type: row.type,
    amount: row.amount,
    description: row.description,
    category: row.category,
    dateISO: row.date.toLocaleDateString("sv-SE", {
      timeZone: "Asia/Ho_Chi_Minh",
    }),
  }));

  return (
    <main className="space-y-6 py-2">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          {t.transactions.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t.transactions.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* Cột trái — Form thêm giao dịch (sticky trên desktop) */}
        <div className="self-start lg:sticky lg:top-20">
          <Card className="rounded-2xl border border-border bg-card ring-0 [--card-spacing:--spacing(5)]">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-foreground">
                {t.transactions.addCardTitle}
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                {t.transactions.addCardDesc}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TransactionForm />
            </CardContent>
          </Card>
        </div>

        {/* Cột phải — Bộ lọc + dòng tóm tắt + danh sách */}
        <section
          aria-label={t.transactions.listSectionAria}
          className="min-w-0 space-y-4"
        >
          <div className="glass-card space-y-3.5 !p-4 sm:!p-5">
            <TransactionFilters {...filter} />

            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-border pt-3 text-13">
              <p className="text-muted-foreground">
                <strong className="font-medium text-foreground tabular-nums">
                  {rows.length}
                </strong>{" "}
                {t.transactions.foundSuffix}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-13">
                <span className="inline-flex items-baseline gap-1 text-muted-foreground">
                  <span>{t.transactions.incomeShort}</span>
                  <strong
                    className={`inline-flex items-baseline font-medium ${INCOME_TEXT_CLASS}`}
                  >
                    <span className="tabular-nums">+</span>
                    <CurrencyAmount amount={filteredIncome} symbol="₫" />
                  </strong>
                </span>
                <span aria-hidden="true" className="text-input">
                  ·
                </span>
                <span className="inline-flex items-baseline gap-1 text-muted-foreground">
                  <span>{t.transactions.expenseShort}</span>
                  <strong
                    className={`inline-flex items-baseline font-medium ${EXPENSE_TEXT_CLASS}`}
                  >
                    <span className="tabular-nums">−</span>
                    <CurrencyAmount amount={filteredExpense} symbol="₫" />
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <TransactionItems rows={items} />
        </section>
      </div>
    </main>
  );
}
