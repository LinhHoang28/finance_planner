"use client";

import { useActionState, useEffect } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Priority } from "@/generated/prisma/enums";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";
import { createWishlistItem } from "./actions";

const PRIORITY_ORDER: Priority[] = ["HIGH", "MEDIUM", "LOW"];

export function WishlistForm() {
  const { t } = useLocale();
  const f = t.wishlist.form;
  const [state, formAction, pending] = useActionState(createWishlistItem, {});
  const { values: v = {}, errors: err = {} } = state;

  useEffect(() => {
    if (state.ok && state.message) {
      toast.success(state.message);
    } else if (state.ok === false && state.message) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <form action={formAction} className="grid gap-4">
      <div className="grid gap-2">
        <label
          htmlFor="wish-name"
          className="text-13 font-medium text-foreground"
        >
          {f.nameLabel}
        </label>
        <input
          id="wish-name"
          name="name"
          placeholder={f.namePlaceholder}
          defaultValue={v.name}
          className="h-10 w-full rounded-md"
        />
        <Err msg={err.name} />
      </div>

      <div className="grid gap-2">
        <label
          htmlFor="wish-cost"
          className="text-13 font-medium text-foreground"
        >
          {f.costLabel}
        </label>
        <div className="flex items-center gap-2">
          <input
            id="wish-cost"
            name="cost"
            inputMode="numeric"
            placeholder={f.costPlaceholder}
            defaultValue={v.cost}
            className="h-10 min-w-0 flex-1 rounded-md text-right tabular-nums"
          />
          <span
            aria-hidden="true"
            className="inline-flex h-10 shrink-0 items-center rounded-md border border-border bg-surface-2 px-3 text-sm font-medium text-muted-foreground select-none"
          >
            ₫
          </span>
        </div>
        <Err msg={err.cost} />
      </div>

      <div className="grid gap-2">
        <label
          htmlFor="wish-priority"
          className="text-13 font-medium text-foreground"
        >
          {f.priorityLabel}
        </label>
        <div className="relative">
          <select
            id="wish-priority"
            name="priority"
            key={`prio-${v.priority ?? "MEDIUM"}`}
            defaultValue={v.priority ?? "MEDIUM"}
            className="h-10 w-full appearance-none rounded-md pr-9"
          >
            {PRIORITY_ORDER.map((p) => (
              <option key={p} value={p}>
                {t.priorities[p]}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>
        <Err msg={err.priority} />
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
