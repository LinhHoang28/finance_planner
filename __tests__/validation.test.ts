import { describe, expect, test } from "vitest";
import {
  calendarNoteSchema,
  transactionFilterSchema,
  transactionSchema,
  wishlistSchema,
} from "@/lib/validation";

describe("transactionSchema (Zod 4)", () => {
  const validToday = new Date().toLocaleDateString("sv-SE");

  test("chấp nhận dữ liệu giao dịch hợp lệ và ép kiểu amount sang số nguyên", () => {
    const parsed = transactionSchema.safeParse({
      type: "EXPENSE",
      amount: "65000",
      description: "  Phở bò tái nạm  ",
      category: "FOOD",
      date: validToday,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.amount).toBe(65_000);
      expect(parsed.data.description).toBe("Phở bò tái nạm");
    }
  });

  test("từ chối số tiền <= 0 hoặc số thập phân", () => {
    expect(
      transactionSchema.safeParse({
        type: "EXPENSE",
        amount: "-5000",
        description: "Test",
        category: "FOOD",
        date: validToday,
      }).success,
    ).toBe(false);

    expect(
      transactionSchema.safeParse({
        type: "EXPENSE",
        amount: "123.45",
        description: "Test",
        category: "FOOD",
        date: validToday,
      }).success,
    ).toBe(false);
  });

  test("từ chối mô tả rỗng hoặc vượt quá 120 ký tự", () => {
    expect(
      transactionSchema.safeParse({
        type: "INCOME",
        amount: "100000",
        description: "   ",
        category: "SALARY",
        date: validToday,
      }).success,
    ).toBe(false);

    expect(
      transactionSchema.safeParse({
        type: "INCOME",
        amount: "100000",
        description: "a".repeat(121),
        category: "SALARY",
        date: validToday,
      }).success,
    ).toBe(false);
  });

  test("từ chối ngày không hợp lệ hoặc ngày ở tương lai", () => {
    expect(
      transactionSchema.safeParse({
        type: "EXPENSE",
        amount: "50000",
        description: "Test",
        category: "BILLS",
        date: "2099-12-31",
      }).success,
    ).toBe(false);
  });
});

describe("transactionFilterSchema & wishlistSchema (Zod 4)", () => {
  test("transactionFilterSchema mặc định range = this-month", () => {
    const parsed = transactionFilterSchema.parse({});
    expect(parsed.range).toBe("this-month");
    expect(parsed.type).toBeUndefined();
    expect(parsed.category).toBeUndefined();
  });

  test("wishlistSchema mặc định priority = MEDIUM và từ chối cost <= 0", () => {
    const ok = wishlistSchema.safeParse({
      name: "Bàn phím cơ",
      cost: "1290000",
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.priority).toBe("MEDIUM");
      expect(ok.data.cost).toBe(1_290_000);
    }

    const bad = wishlistSchema.safeParse({
      name: "",
      cost: "0",
    });
    expect(bad.success).toBe(false);
  });

  test("calendarNoteSchema mặc định tag = REMINDER và chặn nội dung rỗng/ngày sai", () => {
    const ok = calendarNoteSchema.safeParse({
      dateISO: "2026-11-26",
      text: "  Trả tiền điện  ",
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.tag).toBe("REMINDER");
      expect(ok.data.text).toBe("Trả tiền điện");
    }

    expect(
      calendarNoteSchema.safeParse({
        dateISO: "not-a-date",
        text: "Test",
      }).success,
    ).toBe(false);

    expect(
      calendarNoteSchema.safeParse({
        dateISO: "2026-11-26",
        text: "   ",
      }).success,
    ).toBe(false);
  });
});
