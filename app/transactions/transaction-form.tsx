"use client";

import { useActionState, useEffect } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { toast } from "sonner";
import { Category } from "@/generated/prisma/enums";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";
import { createTransaction } from "./actions";

export function TransactionForm() {
  const { t } = useLocale();
  const f = t.transactions.form;
  const [state, formAction, pending] = useActionState(createTransaction, {});
  const { values: v = {}, errors: err = {} } = state;

  useEffect(() => {
    if (state.ok && state.message) {
      toast.success(state.message);
    } else if (state.ok === false && state.message) {
      toast.error(state.message);
    }
  }, [state]);

  const todayISO = new Date().toLocaleDateString("sv-SE");

  return (
    <form action={formAction} className="grid gap-4">
      <div className="grid gap-1.5">
        <label
          htmlFor="tx-type"
          className="text-13 font-medium text-foreground"
        >
          {f.typeLabel}
        </label>
        <div className="relative">
          <select
            id="tx-type"
            name="type"
            key={`type-${v.type ?? "EXPENSE"}`}
            defaultValue={v.type ?? "EXPENSE"}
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
          htmlFor="tx-amount"
          className="text-13 font-medium text-foreground"
        >
          {f.amountLabel}
        </label>
        <div className="relative">
          <input
            id="tx-amount"
            name="amount"
            inputMode="numeric"
            placeholder={f.amountPlaceholder}
            defaultValue={v.amount}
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

      <div className="grid gap-1.5">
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

      <div className="grid gap-1.5">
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

      <div className="grid gap-1.5">
        <label
          htmlFor="tx-date"
          className="text-13 font-medium text-foreground"
        >
          {f.dateLabel}
        </label>
        <input
          id="tx-date"
          name="date"
          type="date"
          defaultValue={v.date ?? todayISO}
          className="h-10 w-full rounded-md tabular-nums"
        />
        <Err msg={err.date} />
      </div>

      <Button
        type="submit"
        disabled={pending}
        className={`mt-1 h-10 w-full cursor-pointer gap-1.5 rounded-lg bg-accent font-medium text-accent-foreground hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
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
    <p role="alert" className="mt-0.5 text-13 text-danger">
      {msg[0]}
    </p>
  ) : null;
