"use server";
import * as z from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { crossedMilestones, wishlistProgress } from "@/lib/finance";
import {
  readValues,
  transactionSchema,
  type FormState,
  type MilestoneHit,
} from "@/lib/validation";

const idSchema = z.string().trim().min(1, { error: "Thiếu mã giao dịch" });

async function getUserBalance(userId: string): Promise<number> {
  const [thu, chi] = await Promise.all([
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { type: "INCOME", userId },
    }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { type: "EXPENSE", userId },
    }),
  ]);
  return (thu._sum.amount ?? 0) - (chi._sum.amount ?? 0);
}

async function findCrossedWishlistMilestones(
  userId: string,
  prevBalance: number,
  nextBalance: number,
): Promise<MilestoneHit[]> {
  if (nextBalance <= prevBalance) return [];
  const items = await prisma.wishlistItem.findMany({
    where: { userId },
    select: { id: true, name: true, cost: true },
    orderBy: { createdAt: "desc" },
  });

  const hits: MilestoneHit[] = [];
  for (const item of items) {
    const prevPct = wishlistProgress(prevBalance, item.cost);
    const nextPct = wishlistProgress(nextBalance, item.cost);
    const crossed = crossedMilestones(prevPct, nextPct);
    const highest = crossed[crossed.length - 1];
    if (highest !== undefined) {
      hits.push({
        itemId: item.id,
        itemName: item.name,
        milestone: highest,
      });
    }
  }
  return hits;
}

export async function createTransaction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const values = readValues(formData);
  const parsed = transactionSchema.safeParse(values);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return { errors: flat.fieldErrors, values };
  }

  const prevBalance =
    parsed.data.type === "INCOME" ? await getUserBalance(user.id) : 0;

  await prisma.transaction.create({
    data: {
      ...parsed.data,
      date: new Date(parsed.data.date),
      userId: user.id,
    },
  });

  const milestones =
    parsed.data.type === "INCOME"
      ? await findCrossedWishlistMilestones(
          user.id,
          prevBalance,
          prevBalance + parsed.data.amount,
        )
      : [];

  revalidatePath("/transactions");
  revalidatePath("/dashboard");
  revalidatePath("/wishlist");
  return { ok: true, message: "Đã thêm giao dịch", milestones };
}

export async function updateTransaction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const idParsed = idSchema.safeParse(formData.get("id"));
  const values = readValues(formData);
  if (!idParsed.success) {
    return { ok: false, message: "Mã giao dịch không hợp lệ", values };
  }
  const parsed = transactionSchema.safeParse(values);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return { errors: flat.fieldErrors, values };
  }

  const prevBalance = await getUserBalance(user.id);

  const res = await prisma.transaction.updateMany({
    where: { id: idParsed.data, userId: user.id },
    data: {
      ...parsed.data,
      date: new Date(parsed.data.date),
    },
  });
  if (res.count === 0) {
    return { ok: false, message: "Không tìm thấy giao dịch", values };
  }

  const nextBalance = await getUserBalance(user.id);
  const milestones = await findCrossedWishlistMilestones(
    user.id,
    prevBalance,
    nextBalance,
  );

  revalidatePath("/transactions");
  revalidatePath("/dashboard");
  revalidatePath("/wishlist");
  return { ok: true, message: "Đã cập nhật giao dịch", milestones };
}

export async function deleteTransaction(
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const idParsed = idSchema.safeParse(formData.get("id"));
  if (!idParsed.success) {
    return { ok: false, message: "Mã giao dịch không hợp lệ" };
  }

  const prevBalance = await getUserBalance(user.id);

  // Chống IDOR: id đến từ form (sửa được bằng DevTools)
  // → luôn lọc thêm userId của người đang đăng nhập
  const res = await prisma.transaction.deleteMany({
    where: { id: idParsed.data, userId: user.id },
  });
  if (res.count === 0) {
    return { ok: false, message: "Không tìm thấy giao dịch" };
  }

  const nextBalance = await getUserBalance(user.id);
  const milestones = await findCrossedWishlistMilestones(
    user.id,
    prevBalance,
    nextBalance,
  );

  revalidatePath("/transactions");
  revalidatePath("/dashboard");
  revalidatePath("/wishlist");
  return { ok: true, message: "Đã xoá giao dịch", milestones };
}
