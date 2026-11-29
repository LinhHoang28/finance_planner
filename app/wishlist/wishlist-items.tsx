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
import { Button } from "@/components/ui/button";
import { deleteWishlistItem, updateWishlistItem } from "./actions";

export type WishlistItemData = {
  id: string;
  name: string;
  cost: number;
  priority: Priority;
};

const PRIORITY_ORDER: Priority[] = ["HIGH", "MEDIUM", "LOW"];

const PRIORITY_RANK: Record<Priority, number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
};

const MILESTONE_POSITION_CLASS: Record<(typeof MILESTONES)[number], string> = {
  50: "left-1/2 -translate-x-1/2",
  75: "left-3/4 -translate-x-1/2",
  100: "right-0",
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
  const [sortMode, setSortMode] = useState<"newest" | "priority">("newest");
  const [fundedCollapsed, setFundedCollapsed] = useState(false);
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
      <div className="glass-card flex flex-col items-center justify-center py-12 text-center">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted-foreground">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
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

  const effectiveBalance = Math.max(0, balance);

  const sortedRows =
    sortMode === "priority"
      ? [...optimisticRows].sort(
          (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
        )
      : optimisticRows;

  const activeRows = sortedRows.filter(
    (item) => wishlistProgress(balance, item.cost) < 100,
  );
  const fundedRows = sortedRows.filter(
    (item) => wishlistProgress(balance, item.cost) >= 100,
  );

  const sortBtnClass = (active: boolean) =>
    `inline-flex h-9 cursor-pointer items-center justify-center rounded-md px-3 text-13 transition-colors ${FOCUS_RING_CLASS} ${
      active
        ? "bg-muted font-medium text-foreground"
        : "font-medium text-muted-foreground hover:text-foreground"
    }`;

  function renderItem(item: WishlistItemData) {
    const progress = wishlistProgress(balance, item.cost);
    const priorityMeta = getPriorityMeta(item.priority);
    const reached = progress >= 100;
    const remaining = Math.max(0, item.cost - effectiveBalance);

    return (
      <li
        key={item.id}
        className="group/wish rounded-2xl border border-border bg-card p-4 transition-colors hover:border-input"
      >
        {editingId === item.id ? (
          <EditWishlistRow item={item} onClose={() => setEditingId(null)} />
        ) : (
          <div className="space-y-2.5">
            {/* Hàng 1: Tên (16px, 600) + chấm màu ưu tiên | Sửa / Xoá */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                <h2
                  className="truncate text-base font-semibold text-foreground"
                  title={item.name}
                >
                  {item.name}
                </h2>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${priorityMeta.dotClass}`}
                  />
                  <span>{t.priorities[item.priority]}</span>
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingId(item.id)}
                  className={`h-9 cursor-pointer gap-1 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground ${FOCUS_RING_CLASS}`}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{labels.editBtn}</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(item.id, item.name)}
                  className={`h-9 cursor-pointer gap-1 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:bg-danger/10 hover:text-danger ${FOCUS_RING_CLASS}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{labels.deleteBtn}</span>
                </Button>
              </div>
            </div>

            {/* Hàng 2: Giá mục tiêu và Còn thiếu nằm cùng một hàng */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-13">
              <div className="text-muted-foreground">
                {labels.targetCost}{" "}
                <strong className="font-medium text-foreground">
                  <CurrencyAmount amount={item.cost} symbol="₫" />
                </strong>
              </div>

              {!reached && (
                <div className="text-muted-foreground">
                  {labels.remainingShort}{" "}
                  <strong className="font-medium text-foreground">
                    <CurrencyAmount amount={remaining} symbol="₫" />
                  </strong>
                </div>
              )}
            </div>

            {/* Hàng 3: Thanh tiến độ mảnh 6px một màu accent + mốc 50/75/100% */}
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {labels.savingProgress}
                </span>

                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  {reached && (
                    <span className="inline-flex items-center gap-1 font-medium text-accent-ink">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{labels.enoughMoney}</span>
                      <span aria-hidden="true">·</span>
                    </span>
                  )}
                  <span className="font-medium text-foreground">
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
                  className="h-full rounded-[3px] bg-accent transition-all duration-300 dark:bg-accent-ink"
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

              <div className="relative h-3.5 w-full text-[11px] leading-none text-muted-foreground tabular-nums select-none">
                <span className="absolute top-0 left-0">0%</span>
                {MILESTONES.map((m) => (
                  <span
                    key={m}
                    className={`absolute top-0 ${MILESTONE_POSITION_CLASS[m]} ${
                      progress >= m ? "font-medium text-accent-ink" : ""
                    }`}
                  >
                    {m}%
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </li>
    );
  }

  return (
    <div className="space-y-4">
      {optimisticRows.length > 1 && (
        <div className="flex items-center justify-end">
          <div
            role="group"
            aria-label={t.wishlist.sortAria}
            className="inline-flex rounded-lg border border-border bg-card p-0.5"
          >
            <button
              type="button"
              data-slot="wishlist-sort"
              aria-pressed={sortMode === "newest"}
              onClick={() => setSortMode("newest")}
              className={sortBtnClass(sortMode === "newest")}
            >
              {t.wishlist.sortNewest}
            </button>
            <button
              type="button"
              data-slot="wishlist-sort"
              aria-pressed={sortMode === "priority"}
              onClick={() => setSortMode("priority")}
              className={sortBtnClass(sortMode === "priority")}
            >
              {t.wishlist.sortPriority}
            </button>
          </div>
        </div>
      )}

      {activeRows.length > 0 && (
        <ul className="grid gap-3">{activeRows.map(renderItem)}</ul>
      )}

      {fundedRows.length > 0 && (
        <div className="space-y-3">
          <button
            type="button"
            data-slot="funded-toggle"
            aria-expanded={!fundedCollapsed}
            onClick={() => setFundedCollapsed((prev) => !prev)}
            className={`flex min-h-10 w-full cursor-pointer items-center justify-between rounded-lg border border-border bg-muted/50 px-3.5 py-2 text-13 font-medium text-muted-foreground transition-colors hover:text-foreground ${FOCUS_RING_CLASS}`}
          >
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2
                className="h-4 w-4 text-accent-ink"
                aria-hidden="true"
              />
              <span className="text-foreground">
                {t.wishlist.fundedGroupTitle}
              </span>
              <span className="tabular-nums">({fundedRows.length})</span>
            </span>

            <span className="inline-flex items-center gap-1 text-xs">
              <span>
                {fundedCollapsed
                  ? t.wishlist.expandBtn
                  : t.wishlist.collapseBtn}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 transition-transform ${
                  fundedCollapsed ? "-rotate-90" : ""
                }`}
              />
            </span>
          </button>

          {!fundedCollapsed && (
            <ul className="grid gap-3">{fundedRows.map(renderItem)}</ul>
          )}
        </div>
      )}
    </div>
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
    <form action={formAction} className="grid gap-3.5">
      <input type="hidden" name="id" value={item.id} />

      <div className="flex items-center justify-between border-b border-border pb-2">
        <span className="text-13 font-semibold text-foreground">
          {labels.editHeading}
        </span>
      </div>

      <div className="grid gap-1.5">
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <label
            htmlFor={`edit-wish-cost-${item.id}`}
            className="text-13 font-medium text-foreground"
          >
            {f.costLabel}
          </label>
          <div className="relative">
            <input
              id={`edit-wish-cost-${item.id}`}
              name="cost"
              inputMode="numeric"
              placeholder={f.costLabel}
              defaultValue={v.cost ?? String(item.cost)}
              className="h-10 w-full rounded-md pr-8 tabular-nums"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground select-none"
            >
              ₫
            </span>
          </div>
          <Err msg={err.cost} />
        </div>

        <div className="grid gap-1.5">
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
    <p role="alert" className="mt-0.5 text-xs font-medium text-danger">
      {msg[0]}
    </p>
  ) : null;
