import { afterEach, beforeAll, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import {
  CategorySpendingCard,
  type CategorySpendingRow,
} from "@/app/dashboard/category-spending-card";
import { LocaleProvider } from "@/components/locale-provider";

beforeAll(() => {
  if (!("ResizeObserver" in globalThis)) {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

afterEach(() => {
  cleanup();
});

describe("CategorySpendingCard", () => {
  test("hiển thị trạng thái rỗng khi chưa có khoản chi nào trong tháng", () => {
    render(
      <LocaleProvider locale="vi">
        <CategorySpendingCard thisMonthRows={[]} allTimeRows={[]} />
      </LocaleProvider>,
    );

    expect(
      screen.getByText("Tháng này chưa có khoản chi nào"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  test("hiển thị bảng phân bổ danh mục, tỷ trọng % và chuyển đổi phạm vi thời gian", () => {
    const thisMonthRows: CategorySpendingRow[] = [
      { category: "FOOD", amount: 600_000 },
      { category: "TRANSPORT", amount: 400_000 },
    ];
    const allTimeRows: CategorySpendingRow[] = [
      { category: "BILLS", amount: 5_000_000 },
    ];

    render(
      <LocaleProvider locale="vi">
        <CategorySpendingCard
          thisMonthRows={thisMonthRows}
          allTimeRows={allTimeRows}
        />
      </LocaleProvider>,
    );

    const table = screen.getByRole("table");
    expect(table).toBeInTheDocument();
    expect(screen.getAllByText("Ăn uống").length).toBeGreaterThan(0);
    expect(screen.getByText("Di chuyển")).toBeInTheDocument();
    expect(screen.getByText("60.0%")).toBeInTheDocument();
    expect(screen.getByText("40.0%")).toBeInTheDocument();

    // Chuyển sang tab "Tất cả"
    fireEvent.click(screen.getByRole("tab", { name: "Tất cả" }));
    expect(screen.getAllByText("Hoá đơn").length).toBeGreaterThan(0);
    expect(screen.getByText("100.0%")).toBeInTheDocument();
  });
});
