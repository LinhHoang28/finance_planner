import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";
import { getDateRange } from "@/lib/finance";
import { transactionFilterSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return Response.json(
      { error: "Chưa đăng nhập" },
      { status: 401 },
    );
  }
  const parsed = transactionFilterSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!parsed.success) {
    return Response.json(
      { error: "Tham số lọc không hợp lệ" },
      { status: 400 },
    );
  }
  const { range, ...rest } = parsed.data;
  try {
    const rows = await prisma.transaction.findMany({
      where: {
        userId: session.user.id,
        date: getDateRange(range),
        ...rest,
      },
      orderBy: { date: "desc" },
    });
    return Response.json(rows);
  } catch {
    return Response.json(
      { error: "Lỗi máy chủ" },
      { status: 500 },
    );
  }
}
