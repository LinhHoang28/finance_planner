"use client";

import {
  useActionState,
  useEffect,
  useOptimistic,
  useState,
  useTransition,
} from "react";
import {
  CheckCircle2,
  ChevronDown,
  Pencil,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { Priority } from "@/generated/prisma/enums";
import { CurrencyAmount } from "@/components/currency-amount";
import { MILESTONES, wishlistProgress } from "@/lib/finance";
import { FOCUS_RING_CLASS, getPriorityMeta } from "@/lib/ui-labels";
import { useLocale } from "@/components/locale-provider";
import { deleteWishlistItem, updateWishlistItem } from "./actions";

export type WishlistItemData = {
  id: string;
  name: string;
  cost: number;
  priority: Priority;
};

const PRIORITY_ORDER: Priority[] = ["HIGH", "MEDIUM", "LOW"];

const MILESTONE_WRAPPER_CLASS: Record<(typeof MILESTONES)[number], string> = {
  50: "left-1/2 -translate-x-1/2 items-center",
  75: "left-3/4 -translate-x-1/2 items-center",
  100: "right-0 items-end",
};

export function WishlistItems({
  rows,
  balance,
}: {
  rows: WishlistItemData[];
  balance: number;
}) {
  const { t } = useLocale();
  const labels = t.wishlist.items;

  const [optimisticRows, removeOptimistic] = useOptimistic(
    rows,
    (current, deletedId: string) => current.filter((r) => r.id !== deletedId),
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function handleDelete(id: string, name: string) {
    if (!window.confirm(`${labels.confirmDeletePrefix} "${name}"?`)) return;
    startTransition(async () => {
      removeOptimistic(id);
      const fd = new FormData();
      fd.set("id", id);
      const res = await deleteWishlistItem(fd);
      if (res?.ok) {
        toast.success(res.message ?? labels.deletedFallback);
      } else {
        toast.error(res?.message ?? labels.deleteFailedFallback);
      }
    });
  }

  if (optimisticRows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-12 text-center shadow-card">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-2 text-muted-foreground">
          <Sparkles className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm font-medium text-foreground">
          {labels.emptyTitle}
        </p>
        <p className="mt-1 max-w-sm text-13 text-muted-foreground">
          {labels.emptyDesc}
        </p>
      </div>
    );
  }

  const effectiveBalance = Math.max(0, balance);

  return (
    <ul className="grid gap-3">
      {optimisticRows.map((item) => {
        const progress = wishlistProgress(balance, item.cost);
        const priorityMeta = getPriorityMeta(item.priority);
        const reached = progress >= 100;
        const remaining = Math.max(0, item.cost - effectiveBalance);

        return (
          <li
            key={item.id}
            className="rounded-xl border border-border bg-surface p-4 shadow-card transition-colors duration-150 sm:px-5"
          >
            {editingId === item.id ? (
              <EditWishlistRow
                item={item}
                onClose={() => setEditingId(null)}
              />
            ) : (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                    <h2
                      className="truncate text-base font-semibold text-foreground"
                      title={item.name}
                    >
                      {item.name}
                    </h2>
                    <span className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-muted-foreground">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${priorityMeta.dotClass}`}
                      />
                      <span>{t.priorities[item.priority]}</span>
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      data-slot="wish-action"
                      onClick={() => setEditingId(item.id)}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface-2 ${FOCUS_RING_CLASS}`}
                    >
                      <Pencil
                        className="h-4 w-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span>{labels.editBtn}</span>
                    </button>

                    <button
                      type="button"
                      data-slot="wish-action"
                      onClick={() => handleDelete(item.id, item.name)}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-expense transition-colors duration-150 hover:border-expense/40 hover:bg-expense/10 ${FOCUS_RING_CLASS}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>{labels.deleteBtn}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-13">
                  <div className="text-muted-foreground">
                    {labels.targetCost}{" "}
                    <strong className="font-medium text-foreground tabular-nums">
                      <CurrencyAmount amount={item.cost} symbol="₫" />
                    </strong>
                  </div>

                  <div className="text-right text-muted-foreground">
                    {labels.remainingShort}{" "}
                    <strong className="font-medium text-foreground tabular-nums">
                      <CurrencyAmount
                        amount={remaining}
                        symbol="₫"
                        className="justify-end"
                      />
                    </strong>
                  </div>
                </div>

                {/* Thanh tiến độ và các mốc 50% / 75% / 100% */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {labels.savingProgress}
                    </span>

                    <span className="inline-flex items-center gap-2 tabular-nums">
                      {reached && (
                        <span className="inline-flex items-center gap-1 font-medium text-income">
                          <CheckCircle2
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                          <span>{labels.enoughMoney}</span>
                        </span>
                      )}
                      <span className="font-semibold text-foreground">
                        {progress}%
                      </span>
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${labels.progressAriaPrefix} ${item.name}`}
                    className="relative h-1.5 w-full overflow-hidden rounded-[3px] bg-border"
                  >
                    <div
                      className="h-full rounded-[3px] bg-accent transition-colors duration-150"
                      style={{ width: `${progress}%` }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-surface/80"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-3/4 w-px bg-surface/80"
                    />
                  </div>

                  <div
                    aria-hidden="true"
                    className="relative h-5 w-full text-[11px] leading-none text-muted-foreground tabular-nums select-none"
                  >
                    {MILESTONES.map((m) => (
                      <span
                        key={m}
                        className={`absolute top-0 flex flex-col gap-1 ${MILESTONE_WRAPPER_CLASS[m]}`}
                      >
                        <span className="h-1.5 w-px bg-input" />
                        <span>{m}%</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function EditWishlistRow({
  item,
  onClose,
}: {
  item: WishlistItemData;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const f = t.wishlist.form;
  const labels = t.wishlist.items;
  const [state, formAction, pending] = useActionState(updateWishlistItem, {});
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
    <form action={formAction} className="grid gap-4">
      <input type="hidden" name="id" value={item.id} />

      <div className="flex items-center justify-between border-b border-border pb-2">
        <span className="text-13 font-semibold text-foreground">
          {labels.editHeading}
        </span>
      </div>

      <div className="grid gap-2">
        <label
          htmlFor={`edit-wish-name-${item.id}`}
          className="text-13 font-medium text-foreground"
        >
          {f.nameLabel}
        </label>
        <input
          id={`edit-wish-name-${item.id}`}
          name="name"
          placeholder={f.nameLabel}
          defaultValue={v.name ?? item.name}
          className="h-10 w-full rounded-md"
        />
        <Err msg={err.name} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <label
            htmlFor={`edit-wish-cost-${item.id}`}
            className="text-13 font-medium text-foreground"
          >
            {f.costLabel}
          </label>
          <div className="flex items-center gap-2">
            <input
              id={`edit-wish-cost-${item.id}`}
              name="cost"
              inputMode="numeric"
              placeholder={f.costLabel}
              defaultValue={v.cost ?? String(item.cost)}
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
            htmlFor={`edit-wish-prio-${item.id}`}
            className="text-13 font-medium text-foreground"
          >
            {f.priorityLabel}
          </label>
          <div className="relative">
            <select
              id={`edit-wish-prio-${item.id}`}
              name="priority"
              key={`edit-prio-${v.priority ?? item.priority}`}
              defaultValue={v.priority ?? item.priority}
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
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          data-slot="wish-edit-action"
          onClick={onClose}
          className={`inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface px-4 text-13 font-medium text-foreground transition-colors duration-150 hover:bg-surface-2 ${FOCUS_RING_CLASS}`}
        >
          {labels.cancelBtn}
        </button>
        <button
          type="submit"
          data-slot="wish-edit-action"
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
