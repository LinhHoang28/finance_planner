import type {
  Category,
  Priority,
  TransactionType,
} from "@/generated/prisma/enums";

export type CategoryColorToken = {
  label: string;
  chartColor: string;
  lightHex: string;
  darkHex: string;
  dotClass: string;
  badgeClass: string;
};

export type CategoryMeta = {
  label: string;
  badgeClass: string;
  chartColor: string;
  lightHex: string;
  darkHex: string;
  dotClass: string;
};

export type PriorityMeta = {
  label: string;
  badgeClass: string;
  dotClass: string;
};

export const EXPENSE_CATEGORY_KEYS = [
  "BILLS",
  "FOOD",
  "INVESTMENT",
  "SHOPPING",
  "TRANSPORT",
  "ENTERTAINMENT",
  "OTHER",
] as const satisfies readonly Category[];

// Bảng màu và nhãn hiển thị cho 8 danh mục giao dịch (Light & Dark Mode)
export const CATEGORY_PALETTE: Record<Category, CategoryColorToken> = {
  BILLS: {
    label: "Hoá đơn",
    chartColor: "var(--cat-bills)",
    lightHex: "#B88328",
    darkHex: "#DBA84E",
    dotClass: "bg-cat-bills",
    badgeClass:
      "border-[#B88328]/30 bg-[#B88328]/10 text-[#865910] dark:border-[#DBA84E]/30 dark:bg-[#DBA84E]/14 dark:text-[#F1C983]",
  },
  FOOD: {
    label: "Ăn uống",
    chartColor: "var(--cat-food)",
    lightHex: "#C86246",
    darkHex: "#E08268",
    dotClass: "bg-cat-food",
    badgeClass:
      "border-[#C86246]/30 bg-[#C86246]/10 text-[#943B23] dark:border-[#E08268]/30 dark:bg-[#E08268]/14 dark:text-[#F4B09C]",
  },
  INVESTMENT: {
    label: "Đầu tư",
    chartColor: "var(--cat-investment)",
    lightHex: "#287D78",
    darkHex: "#52B3AD",
    dotClass: "bg-cat-investment",
    badgeClass:
      "border-[#287D78]/30 bg-[#287D78]/10 text-[#16605A] dark:border-[#52B3AD]/30 dark:bg-[#52B3AD]/14 dark:text-[#8AD9D2]",
  },
  SHOPPING: {
    label: "Mua sắm",
    chartColor: "var(--cat-shopping)",
    lightHex: "#AD5879",
    darkHex: "#CE7C9C",
    dotClass: "bg-cat-shopping",
    badgeClass:
      "border-[#AD5879]/30 bg-[#AD5879]/10 text-[#833555] dark:border-[#CE7C9C]/30 dark:bg-[#CE7C9C]/14 dark:text-[#EBAEC6]",
  },
  TRANSPORT: {
    label: "Di chuyển",
    chartColor: "var(--cat-transport)",
    lightHex: "#3B7A9E",
    darkHex: "#67A6C9",
    dotClass: "bg-cat-transport",
    badgeClass:
      "border-[#3B7A9E]/30 bg-[#3B7A9E]/10 text-[#245182] dark:border-[#67A6C9]/30 dark:bg-[#67A6C9]/14 dark:text-[#A2C6EC]",
  },
  ENTERTAINMENT: {
    label: "Giải trí",
    chartColor: "var(--cat-entertainment)",
    lightHex: "#7462AD",
    darkHex: "#9888CC",
    dotClass: "bg-cat-entertainment",
    badgeClass:
      "border-[#7462AD]/30 bg-[#7462AD]/10 text-[#4D3D88] dark:border-[#9888CC]/30 dark:bg-[#9888CC]/14 dark:text-[#C2B8EC]",
  },
  OTHER: {
    label: "Khác",
    chartColor: "var(--cat-other)",
    lightHex: "#667588",
    darkHex: "#8E9CAE",
    dotClass: "bg-cat-other",
    badgeClass:
      "border-[#667588]/30 bg-[#667588]/10 text-[#435061] dark:border-[#8E9CAE]/30 dark:bg-[#8E9CAE]/14 dark:text-[#BFC9D6]",
  },
  SALARY: {
    label: "Lương",
    chartColor: "var(--cat-salary)",
    lightHex: "#287D78",
    darkHex: "#52B3AD",
    dotClass: "bg-cat-salary",
    badgeClass: "border-income/30 bg-income/10 text-income",
  },
};

export const INCOME_TEXT_CLASS = "text-income";
export const EXPENSE_TEXT_CLASS = "text-expense";
export const DELETE_BUTTON_CLASS =
  "border-expense/30 bg-expense/8 text-expense hover:border-expense/45 hover:bg-expense/15";
export const BADGE_BASE_CLASS =
  "inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium";
export const FOCUS_RING_CLASS =
  "outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface";
export const FOCUS_RING_INSET_CLASS =
  "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent";
export const MONEY_VALUE_CLASS = "tabular-nums tracking-tight";

export const SEMANTIC_CLASSES = {
  incomeText: INCOME_TEXT_CLASS,
  expenseText: EXPENSE_TEXT_CLASS,
  deleteButton: DELETE_BUTTON_CLASS,
  badgeBase: BADGE_BASE_CLASS,
  money: MONEY_VALUE_CLASS,
} as const;

export const TRANSACTION_TYPE_META: Record<
  TransactionType,
  {
    label: string;
    sign: "+" | "-";
    textClass: string;
    badgeClass: string;
  }
> = {
  INCOME: {
    label: "Khoản thu",
    sign: "+",
    textClass: INCOME_TEXT_CLASS,
    badgeClass: "border-income/30 bg-income/10 text-income",
  },
  EXPENSE: {
    label: "Khoản chi",
    sign: "-",
    textClass: EXPENSE_TEXT_CLASS,
    badgeClass: "border-expense/30 bg-expense/10 text-expense",
  },
};

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  FOOD: CATEGORY_PALETTE.FOOD,
  TRANSPORT: CATEGORY_PALETTE.TRANSPORT,
  ENTERTAINMENT: CATEGORY_PALETTE.ENTERTAINMENT,
  SHOPPING: CATEGORY_PALETTE.SHOPPING,
  BILLS: CATEGORY_PALETTE.BILLS,
  SALARY: CATEGORY_PALETTE.SALARY,
  INVESTMENT: CATEGORY_PALETTE.INVESTMENT,
  OTHER: CATEGORY_PALETTE.OTHER,
};

export const PRIORITY_META: Record<Priority, PriorityMeta> = {
  HIGH: {
    label: "Cao",
    dotClass: "bg-cat-food",
    badgeClass: "border-cat-food/35 bg-cat-food/10 text-expense",
  },
  MEDIUM: {
    label: "Trung bình",
    dotClass: "bg-accent-2",
    badgeClass: "border-accent-2/35 bg-accent-2/10 text-warning",
  },
  LOW: {
    label: "Thấp",
    dotClass: "bg-muted-foreground",
    badgeClass: "border-border bg-surface-2 text-muted-foreground",
  },
};

export const CATEGORY_OPTIONS = (
  Object.entries(CATEGORY_META) as [Category, CategoryMeta][]
).map(([value, meta]) => ({
  value,
  ...meta,
}));

export const PRIORITY_OPTIONS = (
  Object.entries(PRIORITY_META) as [Priority, PriorityMeta][]
).map(([value, meta]) => ({
  value,
  ...meta,
}));

export function getCategoryMeta(category: Category): CategoryMeta {
  return CATEGORY_META[category] ?? CATEGORY_META.OTHER;
}

export function getPriorityMeta(priority: Priority): PriorityMeta {
  return PRIORITY_META[priority] ?? PRIORITY_META.MEDIUM;
}
