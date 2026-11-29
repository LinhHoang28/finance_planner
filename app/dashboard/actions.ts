"use server";
import * as z from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { calendarNoteSchema } from "@/lib/validation";

const idSchema = z.string().trim().min(1, { error: "Thiếu mã ghi chú" });

export type CalendarNoteActionResult = {
  ok: boolean;
  message: string;
};

export async function createCalendarNote(
  formData: FormData,
): Promise<CalendarNoteActionResult> {
  const user = await requireUser();
  const parsed = calendarNoteSchema.safeParse({
    dateISO: String(formData.get("dateISO") ?? ""),
    text: String(formData.get("text") ?? ""),
    tag: String(formData.get("tag") ?? "REMINDER"),
  });

  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    const firstErr =
      flat.fieldErrors.text?.[0] ??
      flat.fieldErrors.dateISO?.[0] ??
      flat.fieldErrors.tag?.[0] ??
      "Dữ liệu ghi chú không hợp lệ";
    return { ok: false, message: firstErr };
  }

  await prisma.calendarNote.create({
    data: {
      ...parsed.data,
      userId: user.id,
    },
  });

  revalidatePath("/dashboard");
  return { ok: true, message: "Đã thêm ghi chú" };
}

export async function deleteCalendarNote(
  formData: FormData,
): Promise<CalendarNoteActionResult> {
  const user = await requireUser();
  const idParsed = idSchema.safeParse(formData.get("id"));
  if (!idParsed.success) {
    return { ok: false, message: "Mã ghi chú không hợp lệ" };
  }

  // Chống IDOR: luôn lọc kèm userId của người đang đăng nhập
  const res = await prisma.calendarNote.deleteMany({
    where: { id: idParsed.data, userId: user.id },
  });
  if (res.count === 0) {
    return { ok: false, message: "Không tìm thấy ghi chú" };
  }

  revalidatePath("/dashboard");
  return { ok: true, message: "Đã xoá ghi chú" };
}
