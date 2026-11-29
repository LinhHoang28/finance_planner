"use client";

import { useOptimistic, useState, useTransition } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { NoteTag } from "@/generated/prisma/enums";
import { CurrencyAmount } from "@/components/currency-amount";
import { formatVND } from "@/lib/finance";
import { useLocale } from "@/components/locale-provider";
import {
  EXPENSE_TEXT_CLASS,
  FOCUS_RING_CLASS,
  INCOME_TEXT_CLASS,
} from "@/lib/ui-labels";
import { createCalendarNote, deleteCalendarNote } from "./actions";

export type CalendarTx = {
  dateISO: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  description: string;
};

export type CalendarNoteData = {
  id: string;
  dateISO: string;
  text: string;
  tag: NoteTag;
};

type OptimisticAction =
  | { kind: "add"; note: CalendarNoteData }
  | { kind: "delete"; id: string };

const NOTE_TAG_PREFIX: Record<NoteTag, string> = {
  INCOME: "+",
  BILL: "−",
  REMINDER: "•",
};

export function FinanceCalendar({
  transactions = [],
  initialNotes = [],
}: {
  transactions?: CalendarTx[];
  initialNotes?: CalendarNoteData[];
}) {
  const { t } = useLocale();
  const c = t.dashboard.calendar;

  const today = new Date();
  const [viewDate, setViewDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedISO, setSelectedISO] = useState<string>(() =>
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
  );
  const [noteText, setNoteText] = useState("");
  const [noteTag, setNoteTag] = useState<NoteTag>("REMINDER");
  const [isPending, startTransition] = useTransition();

  const [optimisticNotes, dispatchOptimistic] = useOptimistic(
    initialNotes,
    (current, action: OptimisticAction) => {
      if (action.kind === "add") return [...current, action.note];
      return current.filter((n) => n.id !== action.id);
    },
  );

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed) return;

    const tempNote: CalendarNoteData = {
      id: `temp-${Date.now()}`,
      dateISO: selectedISO,
      text: trimmed,
      tag: noteTag,
    };
    setNoteText("");

    startTransition(async () => {
      dispatchOptimistic({ kind: "add", note: tempNote });
      const fd = new FormData();
      fd.set("dateISO", selectedISO);
      fd.set("text", trimmed);
      fd.set("tag", noteTag);
      const res = await createCalendarNote(fd);
      if (res.ok) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
        setNoteText(trimmed);
      }
    });
  }

  function handleDeleteNote(id: string) {
    startTransition(async () => {
      dispatchOptimistic({ kind: "delete", id });
      const fd = new FormData();
      fd.set("id", id);
      const res = await deleteCalendarNote(fd);
      if (res.ok) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    });
  }

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const todayFullText = new Intl.DateTimeFormat(c.dateLocale, {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(today);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayJS = new Date(year, month, 1).getDay();
  const startOffset = (firstDayJS + 6) % 7;

  const txListByDate = new Map<string, CalendarTx[]>();
  for (const tx of transactions) {
    const list = txListByDate.get(tx.dateISO) ?? [];
    list.push(tx);
    txListByDate.set(tx.dateISO, list);
  }

  const notesByDate = new Map<string, CalendarNoteData[]>();
  for (const n of optimisticNotes) {
    const list = notesByDate.get(n.dateISO) ?? [];
    list.push(n);
    notesByDate.set(n.dateISO, list);
  }

  const cells: (number | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function toISO(y: number, m: number, d: number) {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  ).getTime();
  const selectedDayNotes = notesByDate.get(selectedISO) ?? [];
  const selectedDayTxs = txListByDate.get(selectedISO) ?? [];

  const tagStyle: Record<NoteTag, string> = {
    INCOME: "border-income/30 bg-income/10 text-income",
    BILL: "border-expense/30 bg-expense/10 text-expense",
    REMINDER: "border-accent-2/35 bg-accent-2/10 text-warning",
  };

  const navBtnClass = `inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-border bg-surface px-3 text-13 font-medium text-foreground transition-colors duration-150 hover:bg-surface-2 ${FOCUS_RING_CLASS}`;

  return (
    <section className="glass-card space-y-5 !p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p
            className="text-xs font-medium text-muted-foreground"
            suppressHydrationWarning
          >
            {c.todayPrefix} {todayFullText}
          </p>
          <h2 className="mt-1 text-base font-semibold text-foreground">
            {c.headingPrefix}{" "}
            <span className="tabular-nums">
              {month + 1}/{year}
            </span>
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">{c.hint}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-slot="cal-prev"
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            className={navBtnClass}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>{c.prevMonth}</span>
          </button>
          <button
            type="button"
            data-slot="cal-today"
            onClick={() => {
              setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
              setSelectedISO(
                toISO(today.getFullYear(), today.getMonth(), today.getDate()),
              );
            }}
            className={navBtnClass}
          >
            {c.todayBtn}
          </button>
          <button
            type="button"
            data-slot="cal-next"
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            className={navBtnClass}
          >
            <span>{c.nextMonth}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground sm:gap-2">
        {c.weekdays.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {cells.map((day, idx) => {
          if (day === null) {
            return (
              <div
                key={`empty-${idx}`}
                className="min-h-14 rounded-lg bg-surface-2 sm:min-h-24"
              />
            );
          }

          const cellTime = new Date(year, month, day).getTime();
          const isToday = cellTime === todayStart;
          const iso = toISO(year, month, day);
          const isSelected = iso === selectedISO;
          const dayNotes = notesByDate.get(iso) ?? [];
          const dayTxs = txListByDate.get(iso) ?? [];
          const hasIncome = dayTxs.some((tx) => tx.type === "INCOME");
          const hasExpense = dayTxs.some((tx) => tx.type === "EXPENSE");
          const hiddenTxs = Math.max(0, dayTxs.length - 2);
          const hiddenNotes = Math.max(0, dayNotes.length - 1);
          const hiddenTotal = hiddenTxs + hiddenNotes;
          const hiddenLabel =
            hiddenTxs > 0 && hiddenNotes > 0
              ? `+${hiddenTotal} ${c.moreItemsSuffix}`
              : hiddenTxs > 0
                ? `+${hiddenTxs} ${c.moreTxsSuffix}`
                : `+${hiddenNotes} ${c.moreNotesSuffix}`;
          const hiddenTitle = [
            ...dayNotes.slice(1).map((n) => `${c.noteTitlePrefix} ${n.text}`),
            ...dayTxs
              .slice(2)
              .map((tx) => `${tx.description}: ${formatVND(tx.amount)}`),
          ].join(" • ");

          return (
            <div
              key={iso}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              onClick={() => setSelectedISO(iso)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedISO(iso);
                }
              }}
              className={`relative flex min-h-14 min-w-0 cursor-pointer flex-col justify-between rounded-lg border p-2 text-left text-xs transition-colors duration-150 sm:min-h-24 ${FOCUS_RING_CLASS} ${
                isSelected
                  ? "border-accent bg-accent-soft ring-1 ring-accent"
                  : isToday
                    ? "border-accent/60 bg-surface-2"
                    : "border-border bg-surface hover:border-input"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-semibold tabular-nums ${
                    isToday
                      ? "bg-accent text-accent-foreground"
                      : "text-foreground"
                  }`}
                >
                  {day}
                </span>

                {isToday && (
                  <span className="hidden rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-accent sm:inline">
                    {c.todayBadge}
                  </span>
                )}
              </div>

              {/* Mobile (<640px): chấm chỉ báo gọn để không tràn lưới 7 cột ở 375px */}
              {(dayNotes.length > 0 || dayTxs.length > 0) && (
                <div className="mt-1 flex items-center gap-1 sm:hidden">
                  {hasIncome && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-income"
                    />
                  )}
                  {hasExpense && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-expense"
                    />
                  )}
                  {dayNotes.length > 0 && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-accent-2"
                    />
                  )}
                </div>
              )}

              {/* Tablet/Desktop (>=640px): hiển thị dòng ghi chú và giao dịch */}
              <div className="mt-1.5 hidden space-y-1 overflow-hidden sm:block">
                {dayNotes.slice(0, 1).map((n) => (
                  <div
                    key={n.id}
                    className={`truncate rounded-sm border px-1.5 py-0.5 text-[11px] leading-snug font-medium ${tagStyle[n.tag]}`}
                    title={`${c.noteTitlePrefix} ${n.text}`}
                  >
                    {NOTE_TAG_PREFIX[n.tag]} {n.text}
                  </div>
                ))}

                {dayTxs.slice(0, 2).map((tx, i) => (
                  <div
                    key={`${iso}-tx-${i}`}
                    className={`truncate rounded-sm border px-1.5 py-0.5 text-[11px] leading-snug font-medium ${
                      tx.type === "INCOME"
                        ? "border-income/30 bg-income/10 text-income"
                        : "border-expense/30 bg-expense/10 text-expense"
                    }`}
                    title={`${tx.type === "INCOME" ? "+" : "-"}${formatVND(tx.amount)} — ${tx.description}`}
                  >
                    {tx.type === "INCOME" ? "+" : "−"} {tx.description}
                  </div>
                ))}

                {hiddenTotal > 0 && (
                  <div
                    className="truncate text-[11px] text-muted-foreground tabular-nums"
                    title={hiddenTitle}
                  >
                    {hiddenLabel}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-3 rounded-lg border border-border bg-surface-2 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">
            {c.noteBoxHeading}{" "}
            <span className="tabular-nums">
              {selectedISO.split("-").reverse().join("/")}
            </span>
          </h3>
          <span className="text-xs text-muted-foreground">
            {c.notePrivacyHint}
          </span>
        </div>

        <form
          onSubmit={handleAddNote}
          className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap"
        >
          <div className="relative sm:w-44">
            <select
              value={noteTag}
              onChange={(e) => setNoteTag(e.target.value as NoteTag)}
              aria-label={c.noteTagAria}
              className="h-10 w-full appearance-none rounded-md pr-9"
            >
              <option value="REMINDER">{c.tagReminder}</option>
              <option value="INCOME">{c.tagIncome}</option>
              <option value="BILL">{c.tagBill}</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>

          <input
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder={c.notePlaceholder}
            maxLength={120}
            className="h-10 min-w-0 flex-1 rounded-md"
          />

          <button
            type="submit"
            data-slot="cal-add-note"
            disabled={isPending}
            className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-accent px-4 text-13 font-medium text-accent-foreground transition-colors hover:bg-accent-hover disabled:pointer-events-none disabled:opacity-50 ${FOCUS_RING_CLASS}`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{c.addNoteBtn}</span>
          </button>
        </form>

        {selectedDayNotes.length > 0 && (
          <ul className="space-y-1.5">
            {selectedDayNotes.map((n) => (
              <li
                key={n.id}
                className={`flex items-center justify-between gap-2 rounded-md border px-3 py-1.5 text-13 font-medium ${tagStyle[n.tag]}`}
              >
                <span className="min-w-0 truncate" title={n.text}>
                  {NOTE_TAG_PREFIX[n.tag]} {n.text}
                </span>
                <button
                  type="button"
                  data-slot="cal-delete-note"
                  disabled={isPending}
                  onClick={() => handleDeleteNote(n.id)}
                  className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:bg-surface hover:text-expense disabled:pointer-events-none disabled:opacity-50 ${FOCUS_RING_CLASS}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>{c.deleteBtn}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {selectedDayTxs.length > 0 && (
          <div className="border-t border-border pt-3 text-13 text-muted-foreground">
            <p className="mb-1.5 font-medium text-foreground">
              {c.recordedTxsHeading}
            </p>
            <ul className="space-y-1">
              {selectedDayTxs.map((tx, i) => (
                <li
                  key={i}
                  className="flex items-baseline justify-between gap-3"
                  title={`${tx.description}: ${formatVND(tx.amount)}`}
                >
                  <span className="min-w-0 truncate text-foreground">
                    {tx.description}
                  </span>
                  <CurrencyAmount
                    amount={tx.type === "INCOME" ? tx.amount : -tx.amount}
                    showPlus
                    className={`shrink-0 font-medium ${
                      tx.type === "INCOME"
                        ? INCOME_TEXT_CLASS
                        : EXPENSE_TEXT_CLASS
                    }`}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
