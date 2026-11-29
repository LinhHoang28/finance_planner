"use client";

import {
  useActionState,
  useEffect,
  useOptimistic,
  useState,
  useTransition,
} from "react";
import { ChevronDown, Inbox, Pencil, Plus, Trash2 } from "lucide-react";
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
        for (const hit of res.milestones ?? []) {
          const text =
            hit.milestone >= 100
              ? `${t.transactions.milestoneReached100} "${hit.itemName}"!`
              : `${t.transactions.milestoneCrossedPrefix} "${hit.itemName}" ${t.transactions.milestoneCrossedSuffix} ${hit.milestone}%!`;
          toast.success(text);
        }
      } else {
        toast.error(res?.message ?? labels.deleteFailedFallback);
      }
    });
  }

  function handleFocusAddForm() {
    const amountInput = document.getElementById(
      "tx-amount",
    ) as HTMLInputElement | null;
    if (!amountInput) return;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    amountInput.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "center",
    });
    amountInput.focus({ preventScroll: true });
  }

  if (optimisticRows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-12 text-center shadow-card">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-2 text-muted-foreground">
          <Inbox className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm font-medium text-foreground">
          {labels.emptyTitle}
        </p>
        <p className="mt-1 max-w-md text-13 text-muted-foreground">
          {labels.emptyDesc}
        </p>
        <button
          type="button"
          data-slot="empty-add-first"
          onClick={handleFocusAddForm}
          className={`mt-5 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{labels.addFirstBtn}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-card">
      <ul className="divide-y divide-border">
        {optimisticRows.map((tx) => {
          const catMeta = getCategoryMeta(tx.category);
          const isIncome = tx.type === "INCOME";

          return (
            <li
              key={tx.id}
              className="group/tx px-4 py-3 transition-colors duration-150 hover:bg-surface-2 sm:px-5"
            >
              {editingId === tx.id ? (
                <EditTransactionRow
                  item={tx}
                  onClose={() => setEditingId(null)}
                />
              ) : (
                <div className="flex items-center justify-between gap-3 sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-sm font-medium text-foreground"
                      title={tx.description}
                    >
                      {tx.description}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-13 text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${catMeta.dotClass}`}
                          style={{ backgroundColor: catMeta.chartColor }}
                          aria-hidden="true"
                        />
                        <span>{t.categories[tx.category]}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatDateVN(tx.dateISO)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <span
                      className={`inline-flex items-baseline justify-end text-right text-sm font-semibold whitespace-nowrap tabular-nums sm:text-base ${
                        isIncome ? INCOME_TEXT_CLASS : EXPENSE_TEXT_CLASS
                      }`}
                    >
                      <span>{isIncome ? "+" : "−"}</span>
                      <CurrencyAmount amount={tx.amount} symbol="₫" />
                    </span>

                    <div className="flex shrink-0 items-center gap-1 md:opacity-0 md:transition-opacity md:duration-150 md:group-focus-within/tx:opacity-100 md:group-hover/tx:opacity-100">
                      <button
                        type="button"
                        data-slot="row-action"
                        aria-label={labels.editBtn}
                        title={labels.editBtn}
                        onClick={() => setEditingId(tx.id)}
                        className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-13 font-medium text-muted-foreground transition-colors duration-150 hover:bg-surface hover:text-foreground md:w-auto md:px-2.5 ${FOCUS_RING_CLASS}`}
                      >
                        <Pencil className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="sr-only md:not-sr-only">
                          {labels.editBtn}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-slot="row-action"
                        aria-label={labels.deleteBtn}
                        title={labels.deleteBtn}
                        onClick={() => handleDelete(tx.id, tx.description)}
                        className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-13 font-medium text-expense transition-colors duration-150 hover:bg-expense/10 md:w-auto md:px-2.5 ${FOCUS_RING_CLASS}`}
                      >
                        <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="sr-only md:not-sr-only">
                          {labels.deleteBtn}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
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

  const {
    milestoneReached100,
    milestoneCrossedPrefix,
    milestoneCrossedSuffix,
  } = t.transactions;

  useEffect(() => {
    if (state.ok) {
      toast.success(state.message ?? labels.updatedFallback);
      for (const hit of state.milestones ?? []) {
        const text =
          hit.milestone >= 100
            ? `${milestoneReached100} "${hit.itemName}"!`
            : `${milestoneCrossedPrefix} "${hit.itemName}" ${milestoneCrossedSuffix} ${hit.milestone}%!`;
        toast.success(text);
      }
      onClose();
    } else if (state.message && !state.errors) {
      toast.error(state.message);
    }
  }, [
    state,
    onClose,
    labels.updatedFallback,
    milestoneReached100,
    milestoneCrossedPrefix,
    milestoneCrossedSuffix,
  ]);

  return (
    <form
      action={formAction}
      className="grid gap-4 rounded-lg border border-border bg-surface p-4"
    >
      <input type="hidden" name="id" value={item.id} />

      <div className="flex items-center justify-between border-b border-border pb-2">
        <span className="text-13 font-semibold text-foreground">
          {labels.editHeading}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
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

        <div className="grid gap-2">
          <label
            htmlFor={`edit-amount-${item.id}`}
            className="text-13 font-medium text-foreground"
          >
            {f.amountLabel}
          </label>
          <div className="flex items-center gap-2">
            <input
              id={`edit-amount-${item.id}`}
              name="amount"
              inputMode="numeric"
              placeholder={f.amountLabel}
              defaultValue={v.amount ?? String(item.amount)}
              className="h-10 min-w-0 flex-1 rounded-md text-right tabular-nums"
            />
            <span
              aria-hidden="true"
              className="inline-flex h-10 shrink-0 items-center rounded-md border border-border bg-surface-2 px-3 text-sm font-medium text-muted-foreground select-none"
            >
              ₫
            </span>
          </div>
          <Err msg={err.amount} />
        </div>
      </div>

      <div className="grid gap-2">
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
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

        <div className="grid gap-2">
          <label
            htmlFor={`edit-date-${item.id}`}
            className="text-13 font-medium text-foreground"
          >
            {f.dateLabel}
          </label>
          <div className="relative">
            <input
              id={`edit-date-${item.id}`}
              name="date"
              type="date"
              defaultValue={v.date ?? item.dateISO}
              className="custom-date-input h-10 w-full appearance-none rounded-md pr-9 tabular-nums"
            />
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
          <Err msg={err.date} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          data-slot="edit-action"
          onClick={onClose}
          className={`inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface px-4 text-13 font-medium text-foreground transition-colors duration-150 hover:bg-surface-2 ${FOCUS_RING_CLASS}`}
        >
          {labels.cancelBtn}
        </button>
        <button
          type="submit"
          data-slot="edit-action"
          disabled={pending}
          className={`inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-accent px-4 text-13 font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover disabled:pointer-events-none disabled:opacity-50 ${FOCUS_RING_CLASS}`}
        >
          {pending ? labels.saving : labels.saveBtn}
        </button>
      </div>
    </form>
  );
}

const Err = ({ msg }: { msg?: string[] }) =>
  msg ? (
    <p role="alert" className="mt-1 text-13 text-expense">
      {msg[0]}
    </p>
  ) : null;
