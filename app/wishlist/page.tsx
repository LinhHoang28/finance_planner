import { CheckCircle2 } from "lucide-react";
import { CurrencyAmount } from "@/components/currency-amount";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { wishlistProgress } from "@/lib/finance";
import { getDict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { EXPENSE_TEXT_CLASS } from "@/lib/ui-labels";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { WishlistForm } from "./wishlist-form";
import { WishlistItems } from "./wishlist-items";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const [user, locale] = await Promise.all([requireUser(), getLocale()]);
  const t = getDict(locale);

  const [rows, thu, chi] = await Promise.all([
    prisma.wishlistItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { type: "INCOME", userId: user.id },
    }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { type: "EXPENSE", userId: user.id },
    }),
  ]);

  const balance = (thu._sum.amount ?? 0) - (chi._sum.amount ?? 0);
  const items = rows.map((w) => ({
    id: w.id,
    name: w.name,
    cost: w.cost,
    priority: w.priority,
  }));

  const readyCount = items.reduce(
    (count, w) =>
      wishlistProgress(balance, w.cost) >= 100 ? count + 1 : count,
    0,
  );

  return (
    <main className="space-y-6 py-2">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          {t.wishlist.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t.wishlist.subtitle}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {t.wishlist.independentNote}
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* Cột trái — Form thêm mục tiêu (sticky trên desktop) */}
        <div className="self-start lg:sticky lg:top-20">
          <Card className="rounded-2xl border border-border bg-card ring-0 [--card-spacing:--spacing(5)]">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-foreground">
                {t.wishlist.addCardTitle}
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                {t.wishlist.addCardDesc}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <WishlistForm />
            </CardContent>
          </Card>
        </div>

        {/* Cột phải — Dòng tóm tắt số dư khả dụng + Danh sách mục tiêu */}
        <section
          aria-label={t.wishlist.listSectionAria}
          className="min-w-0 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border border-border bg-card px-4 py-3 text-13">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="text-muted-foreground">
                {t.wishlist.availableBalance}:
              </span>
              <CurrencyAmount
                amount={balance}
                symbol="₫"
                className={`font-semibold ${
                  balance < 0 ? EXPENSE_TEXT_CLASS : "text-foreground"
                }`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
              <span>
                {t.wishlist.totalPrefix}{" "}
                <strong className="font-medium text-foreground tabular-nums">
                  {items.length}
                </strong>{" "}
                {t.wishlist.totalSuffix}
              </span>

              {items.length > 0 && (
                <>
                  <span aria-hidden="true" className="text-input">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-accent-ink">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="tabular-nums">
                      {readyCount}/{items.length}
                    </span>
                    <span>{t.wishlist.readySuffix}</span>
                  </span>
                </>
              )}
            </div>
          </div>

          <WishlistItems rows={items} balance={balance} />
        </section>
      </div>
    </main>
  );
}
