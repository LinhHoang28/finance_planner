import * as z from "zod";
import {
  Category, NoteTag, Priority, TransactionType,
} from "@/generated/prisma/enums";

export const transactionSchema = z.object({
  type: z.enum(TransactionType,
    { error: "Chọn loại giao dịch" }),
  amount: z.coerce.number()
    .int({ error: "Phải là số nguyên" })
    .positive({ error: "Phải lớn hơn 0" }),
  description: z.string().trim()
    .min(1, { error: "Nhập mô tả" })
    .max(120, { error: "Tối đa 120 ký tự" }),
  category: z.enum(Category,
    { error: "Chọn danh mục" }),
  date: z.iso.date({ error: "Ngày không hợp lệ" })
    .refine((d) => d <= new Date().toLocaleDateString("sv-SE"), {
      error: "Ngày không được ở tương lai",
    }),
});

type Field = keyof z.infer<typeof transactionSchema>;
type Values = Partial<Record<Field, string>>;

export type MilestoneHit = {
  itemId: string;
  itemName: string;
  milestone: number;
};

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<Field, string[]>>;
  values?: Values;
  milestones?: MilestoneHit[];
};

export function readValues(data: FormData): Values {
  const fields = Object.keys(transactionSchema.shape);
  return Object.fromEntries(
    fields.map((f) => [f, String(data.get(f) ?? "")]),
  );
}

export const wishlistSchema = z.object({
  name: z.string().trim()
    .min(1, { error: "Nhập tên món đồ" })
    .max(120, { error: "Tối đa 120 ký tự" }),
  cost: z.coerce.number()
    .int({ error: "Phải là số nguyên" })
    .positive({ error: "Phải lớn hơn 0" }),
  priority: z.enum(Priority,
    { error: "Chọn mức ưu tiên" }).default("MEDIUM"),
});

type WishlistField = keyof z.infer<typeof wishlistSchema>;
type WishlistValues = Partial<Record<WishlistField, string>>;

export type WishlistFormState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<WishlistField, string[]>>;
  values?: WishlistValues;
};

export function readWishlistValues(data: FormData): WishlistValues {
  const fields = Object.keys(wishlistSchema.shape);
  return Object.fromEntries(
    fields.map((f) => [f, String(data.get(f) ?? "")]),
  );
}

export const RANGES =
  ["this-month", "last-month", "all"] as const;

export const transactionFilterSchema = z.object({
  range: z.enum(RANGES).default("this-month"),
  type: z.enum(TransactionType).optional(),
  category: z.enum(Category).optional(),
});

export type Filters =
  z.infer<typeof transactionFilterSchema>;

export const calendarNoteSchema = z.object({
  dateISO: z.iso.date({ error: "Ngày không hợp lệ" }),
  text: z.string().trim()
    .min(1, { error: "Nhập nội dung ghi chú" })
    .max(120, { error: "Tối đa 120 ký tự" }),
  tag: z.enum(NoteTag, { error: "Chọn loại ghi chú" }).default("REMINDER"),
});
