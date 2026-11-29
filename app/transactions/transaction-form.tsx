"use client";

import { useActionState, useEffect, useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { toast } from "sonner";
import { Category, type TransactionType } from "@/generated/prisma/enums";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";
import { createTransaction } from "./actions";

function TypeSegmentedControl({
  defaultType,
  typeLabel,
  typeExpense,
  typeIncome,
  segExpense,
  segIncome,
}: {
  defaultType: TransactionType;
  typeLabel: string;
  typeExpense: string;
  typeIncome: string;
  segExpense: string;
  segIncome: string;
}) {
  const [selected, setSelected] = useState<TransactionType>(defaultType);

  const segmentClass = (active: boolean) =>
    `inline-flex h-10 cursor-pointer items-center justify-center rounded-md border text-sm transition-colors duration-150 ${FOCUS_RING_CLASS} ${
      active
        ? "border-accent bg-accent-soft font-semibold text-accent"
        : "border-input bg-surface font-medium text-muted-foreground hover:bg-surface-2 hover:text-foreground"
    }`;

  return (
    <>
      <select
        id="tx-type"
        name="type"
        value={selected}
        onChange={(e) => setSelected(e.target.value as TransactionType)}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      >
        <option value="EXPENSE">{typeExpense}</option>
        <option value="INCOME">{typeIncome}</option>
      </select>

      <div
        role="radiogroup"
        aria-label={typeLabel}
        className="grid grid-cols-2 gap-2"
      >
        <button
          type="button"
          role="radio"
          data-slot="type-segment"
          aria-checked={selected === "EXPENSE"}
          onClick={() => setSelected("EXPENSE")}
          className={segmentClass(selected === "EXPENSE")}
        >
          {segExpense}
        </button>
        <button
          type="button"
          role="radio"
          data-slot="type-segment"
          aria-checked={selected === "INCOME"}
          onClick={() => setSelected("INCOME")}
          className={segmentClass(selected === "INCOME")}
        >
          {segIncome}
        </button>
      </div>
    </>
  );
}

export function TransactionForm() {
  const { t } = useLocale();
  const f = t.transactions.form;
  const [state, formAction, pending] = useActionState(createTransaction, {});
  const { values: v = {}, errors: err = {} } = state;

  const {
    milestoneReached100,
    milestoneCrossedPrefix,
    milestoneCrossedSuffix,
  } = t.transactions;

  useEffect(() => {
    if (state.ok && state.message) {
      toast.success(state.message);
      for (const hit of state.milestones ?? []) {
        const text =
          hit.milestone >= 100
            ? `${milestoneReached100} "${hit.itemName}"!`
            : `${milestoneCrossedPrefix} "${hit.itemName}" ${milestoneCrossedSuffix} ${hit.milestone}%!`;
        toast.success(text);
      }
    } else if (state.ok === false && state.message) {
      toast.error(state.message);
    }
  }, [
    state,
    milestoneReached100,
    milestoneCrossedPrefix,
    milestoneCrossedSuffix,
  ]);

  const todayISO = new Date().toLocaleDateString("sv-SE");
  const initialType: TransactionType =
    v.type === "INCOME" ? "INCOME" : "EXPENSE";

  return (
    <form action={formAction} className="grid gap-4">
      <div className="grid gap-2">
        <label
          htmlFor="tx-type"
          className="text-13 font-medium text-foreground"
        >
          {f.typeLabel}
        </label>
        <TypeSegmentedControl
          key={`type-${initialType}`}
          defaultType={initialType}
          typeLabel={f.typeLabel}
          typeExpense={f.typeExpense}
          typeIncome={f.typeIncome}
          segExpense={f.segExpense}
          segIncome={f.segIncome}
        />
        <Err msg={err.type} />
      </div>

      <div className="grid gap-2">
        <label
          htmlFor="tx-amount"
          className="text-13 font-medium text-foreground"
        >
          {f.amountLabel}
        </label>
        <div className="flex items-center gap-2">
          <input
            id="tx-amount"
            name="amount"
            inputMode="numeric"
            placeholder={f.amountPlaceholder}
            defaultValue={v.amount}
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

      <div className="grid gap-2">
        <label
          htmlFor="tx-description"
          className="text-13 font-medium text-foreground"
        >
          {f.descLabel}
        </label>
        <input
          id="tx-description"
          name="description"
          placeholder={f.descPlaceholder}
          defaultValue={v.description}
          className="h-10 w-full rounded-md"
        />
        <Err msg={err.description} />
      </div>

      <div className="grid gap-2">
        <label
          htmlFor="tx-category"
          className="text-13 font-medium text-foreground"
        >
          {f.categoryLabel}
        </label>
        <div className="relative">
          <select
            id="tx-category"
            name="category"
            key={`cat-${v.category ?? "FOOD"}`}
            defaultValue={v.category ?? "FOOD"}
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
          htmlFor="tx-date"
          className="text-13 font-medium text-foreground"
        >
          {f.dateLabel}
        </label>
        <div className="relative">
          <input
            id="tx-date"
            name="date"
            type="date"
            defaultValue={v.date ?? todayISO}
            className="custom-date-input h-10 w-full appearance-none rounded-md pr-9 tabular-nums"
          />
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>
        <Err msg={err.date} />
      </div>

      <Button
        type="submit"
        disabled={pending}
        className={`h-10 w-full cursor-pointer gap-2 rounded-lg bg-accent font-medium text-accent-foreground hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>{pending ? f.saving : f.submitBtn}</span>
      </Button>

      {state.ok && <output className="sr-only">{state.message}</output>}
    </form>
  );
}

const Err = ({ msg }: { msg?: string[] }) =>
  msg ? (
    <p role="alert" className="mt-1 text-13 text-expense">
      {msg[0]}
    </p>
  ) : null;
