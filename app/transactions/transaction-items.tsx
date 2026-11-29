"use client";

import {
  useActionState,
  useEffect,
  useOptimistic,
  useState,
  useTransition,
} from "react";
import { ChevronDown, Inbox, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Category, type TransactionType } from "@/generated/prisma/enums";
import { CurrencyAmount } from "@/components/currency-amount";
import {
  EXPENSE_TEXT_CLASS,
  FOCUS_RING_CLASS,
  INCOME_TEXT_CLASS,
  getCategoryMeta,
} from "@/lib/ui-labels";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { deleteTransaction, updateTransaction } from "./actions";

export type TransactionItemData = {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  category: Category;
  dateISO: string;
};

function formatDateVN(dateISO: string): string {
  const [y, m, d] = dateISO.split("-");
  return d && m && y ? `${d}/${m}/${y}` : dateISO;
}

export function TransactionItems({ rows }: { rows: TransactionItemData[] }) {
  const { t } = useLocale();
  const labels = t.transactions.items;

  const [optimisticRows, removeOptimistic] = useOptimistic(
    rows,
    (current, deletedId: string) => current.filter((r) => r.id !== deletedId),
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function handleDelete(id: string, description: string) {
    if (!window.confirm(`${labels.confirmDeletePrefix} "${description}"?`)) {
      return;
    }
    startTransition(async () => {
      removeOptimistic(id);
      const fd = new FormData();
      fd.set("id", id);
      const res = await deleteTransaction(fd);
      if (res?.ok) {
        toast.success(res.message ?? labels.deletedFallback);
      } else {
        toast.error(res?.message ?? labels.deleteFailedFallback);
      }
    });
  }

  if (optimisticRows.length === 0) {
    return (
      <div className="glass-card flex flex-col items-center justify-center py-12 text-center">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted-foreground">
          <Inbox className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm font-medium text-foreground">
          {labels.emptyTitle}
        </p>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          {labels.emptyDesc}
        </p>
      </div>
    );
  }

  // Gom nhóm theo ngày ở tầng hiển thị, giữ nguyên thứ tự từ server
  const dateGroups: { dateISO: string; items: TransactionItemData[] }[] = [];
  for (const tx of optimisticRows) {
    const last = dateGroups[dateGroups.length - 1];
    if (last && last.dateISO === tx.dateISO) {
      last.items.push(tx);
    } else {
      dateGroups.push({ dateISO: tx.dateISO, items: [tx] });
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      {dateGroups.map((group, groupIdx) => (
        <div
          key={group.dateISO}
          className={groupIdx > 0 ? "border-t border-border" : undefined}
        >
          <div className="border-b border-border bg-muted/45 px-4 py-2 text-xs font-medium text-muted-foreground tabular-nums sm:px-5">
            {formatDateVN(group.dateISO)}
          </div>

          <ul className="divide-y divide-border">
            {group.items.map((tx) => {
              const catMeta = getCategoryMeta(tx.category);
              const isIncome = tx.type === "INCOME";

              return (
                <li
                  key={tx.id}
                  className="group/tx px-4 py-3.5 transition-colors hover:bg-muted/35 sm:px-5"
                >
                  {editingId === tx.id ? (
                    <EditTransactionRow
                      item={tx}
                      onClose={() => setEditingId(null)}
                    />
                  ) : (
                    <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
                      <div className="min-w-0 space-y-1">
                        <p
                          className="truncate text-sm font-medium text-foreground"
                          title={tx.description}
                        >
                          {tx.description}
                        </p>

                        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${catMeta.dotClass}`}
                            style={{ backgroundColor: catMeta.chartColor }}
                            aria-hidden="true"
                          />
                          <span>{t.categories[tx.category]}</span>
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end sm:gap-4">
                        <CurrencyAmount
                          amount={isIncome ? tx.amount : -tx.amount}
                          showPlus
                          symbol="₫"
                          className={`justify-end text-right text-base font-semibold ${
                            isIncome ? INCOME_TEXT_CLASS : EXPENSE_TEXT_CLASS
                          }`}
                        />

                        <div className="flex shrink-0 items-center gap-1 md:opacity-0 md:transition-opacity md:group-focus-within/tx:opacity-100 md:group-hover/tx:opacity-100">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingId(tx.id)}
                            className={`h-9 cursor-pointer gap-1 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground ${FOCUS_RING_CLASS}`}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{labels.editBtn}</span>
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(tx.id, tx.description)}
                            className={`h-9 cursor-pointer gap-1 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:bg-danger/10 hover:text-danger ${FOCUS_RING_CLASS}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{labels.deleteBtn}</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function EditTransactionRow({
  item,
  onClose,
}: {
  item: TransactionItemData;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const f = t.transactions.form;
  const labels = t.transactions.items;
  const [state, formAction, pending] = useActionState(updateTransaction, {});
  const { values: v = {}, errors: err = {} } = state;

  useEffect(() => {
    if (state.ok) {
      toast.success(state.message ?? labels.updatedFallback);
      onClose();
    } else if (state.message && !state.errors) {
      toast.error(state.message);
    }
  }, [state, onClose, labels.updatedFallback]);

  return (
    <form
      action={formAction}
      className="grid gap-3.5 rounded-lg border border-border bg-muted/35 p-3.5"
    >
      <input type="hidden" name="id" value={item.id} />

      <div className="flex items-center justify-between border-b border-border pb-2">
        <span className="text-13 font-semibold text-foreground">
          {labels.editHeading}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <label
            htmlFor={`edit-type-${item.id}`}
            className="text-13 font-medium text-foreground"
          >
            {f.typeLabel}
          </label>
          <div className="relative">
            <select
              id={`edit-type-${item.id}`}
              name="type"
              key={`edit-type-${v.type ?? item.type}`}
              defaultValue={v.type ?? item.type}
              className="h-10 w-full appearance-none rounded-md pr-9"
            >
              <option value="EXPENSE">{f.typeExpense}</option>
              <option value="INCOME">{f.typeIncome}</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
          <Err msg={err.type} />
        </div>

        <div className="grid gap-1.5">
          <label
            htmlFor={`edit-amount-${item.id}`}
            className="text-13 font-medium text-foreground"
          >
            {f.amountLabel}
          </label>
          <div className="relative">
            <input
              id={`edit-amount-${item.id}`}
              name="amount"
              inputMode="numeric"
              placeholder={f.amountLabel}
              defaultValue={v.amount ?? String(item.amount)}
              className="h-10 w-full rounded-md pr-8 tabular-nums"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground select-none"
            >
              ₫
            </span>
          </div>
          <Err msg={err.amount} />
        </div>
      </div>

      <div className="grid gap-1.5">
        <label
          htmlFor={`edit-desc-${item.id}`}
          className="text-13 font-medium text-foreground"
        >
          {f.descLabel}
        </label>
        <input
          id={`edit-desc-${item.id}`}
          name="description"
          placeholder={labels.descPlaceholder}
          defaultValue={v.description ?? item.description}
          className="h-10 w-full rounded-md"
        />
        <Err msg={err.description} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <label
            htmlFor={`edit-cat-${item.id}`}
            className="text-13 font-medium text-foreground"
          >
            {f.categoryLabel}
          </label>
          <div className="relative">
            <select
              id={`edit-cat-${item.id}`}
              name="category"
              key={`edit-cat-${v.category ?? item.category}`}
              defaultValue={v.category ?? item.category}
              className="h-10 w-full appearance-none rounded-md pr-9"
            >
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
          <Err msg={err.category} />
        </div>

        <div className="grid gap-1.5">
          <label
            htmlFor={`edit-date-${item.id}`}
            className="text-13 font-medium text-foreground"
          >
            {f.dateLabel}
          </label>
          <input
            id={`edit-date-${item.id}`}
            name="date"
            type="date"
            defaultValue={v.date ?? item.dateISO}
            className="h-10 w-full rounded-md tabular-nums"
          />
          <Err msg={err.date} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          className={`h-9 cursor-pointer rounded-lg px-3.5 text-13 font-medium ${FOCUS_RING_CLASS}`}
        >
          {labels.cancelBtn}
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={pending}
          className={`h-9 cursor-pointer rounded-lg bg-accent px-3.5 text-13 font-medium text-accent-foreground hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
        >
          {pending ? labels.saving : labels.saveBtn}
        </Button>
      </div>
    </form>
  );
}

const Err = ({ msg }: { msg?: string[] }) =>
  msg ? (
    <p role="alert" className="mt-0.5 text-13 text-danger">
      {msg[0]}
    </p>
  ) : null;
