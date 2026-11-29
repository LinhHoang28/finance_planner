"use server";
import * as z from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import {
  readWishlistValues,
  wishlistSchema,
  type WishlistFormState,
} from "@/lib/validation";

const idSchema = z.string().trim().min(1, { error: "Thiếu mã mục tiêu" });

export async function createWishlistItem(
  _prev: WishlistFormState,
  formData: FormData,
): Promise<WishlistFormState> {
  const user = await requireUser();
  const values = readWishlistValues(formData);
  const parsed = wishlistSchema.safeParse(values);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return { errors: flat.fieldErrors, values };
  }

  await prisma.wishlistItem.create({
    data: {
      ...parsed.data,
      userId: user.id,
    },
  });
  revalidatePath("/wishlist");
  revalidatePath("/dashboard");
  return { ok: true, message: "Đã thêm mục tiêu vào wishlist" };
}

export async function updateWishlistItem(
  _prev: WishlistFormState,
  formData: FormData,
): Promise<WishlistFormState> {
  const user = await requireUser();
  const idParsed = idSchema.safeParse(formData.get("id"));
  const values = readWishlistValues(formData);
  if (!idParsed.success) {
    return { ok: false, message: "Mã mục tiêu không hợp lệ", values };
  }
  const parsed = wishlistSchema.safeParse(values);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return { errors: flat.fieldErrors, values };
  }

  // Chống IDOR: luôn lọc kèm userId của người đang đăng nhập
  const res = await prisma.wishlistItem.updateMany({
    where: { id: idParsed.data, userId: user.id },
    data: parsed.data,
  });
  if (res.count === 0) {
    return { ok: false, message: "Không tìm thấy mục tiêu", values };
  }
  revalidatePath("/wishlist");
  revalidatePath("/dashboard");
  return { ok: true, message: "Đã cập nhật mục tiêu" };
}

export async function deleteWishlistItem(
  formData: FormData,
): Promise<WishlistFormState> {
  const user = await requireUser();
  const idParsed = idSchema.safeParse(formData.get("id"));
  if (!idParsed.success) {
    return { ok: false, message: "Mã mục tiêu không hợp lệ" };
  }

  // Chống IDOR: id đến từ form (sửa được bằng DevTools)
  // → luôn lọc thêm userId của người đang đăng nhập
  const res = await prisma.wishlistItem.deleteMany({
    where: { id: idParsed.data, userId: user.id },
  });
  if (res.count === 0) {
    return { ok: false, message: "Không tìm thấy mục tiêu" };
  }
  revalidatePath("/wishlist");
  revalidatePath("/dashboard");
  return { ok: true, message: "Đã xoá mục tiêu" };
}
