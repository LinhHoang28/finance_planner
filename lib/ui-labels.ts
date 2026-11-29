import type {
  Category,
  Priority,
  TransactionType,
} from "@/generated/prisma/enums";

export type CategoryColorToken = {
  /** Nhãn tiếng Việt chuẩn */
  label: string;
  /** Biến CSS tự động thích ứng Light / Dark Mode cho biểu đồ & chấm màu */
  chartColor: string;
  /** Mã màu chuẩn trên Light Mode (tham chiếu trực tiếp khi cần hex tĩnh) */
  lightHex: string;
  /** Mã màu chuẩn trên Dark Mode (tham chiếu trực tiếp khi cần hex tĩnh) */
  darkHex: string;
  /** Class Tailwind cho chấm tròn chú thích */
  dotClass: string;
  /** Class Tailwind cho badge danh mục có độ tương phản WCAG AA trên cả 2 nền */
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
  /** Chấm màu nhỏ cạnh nhãn ưu tiên (thay cho chip có nền) */
  dotClass: string;
};

/**
 * Danh sách 7 danh mục chi tiêu cốt lõi theo chuẩn Fintech.
 */
export const EXPENSE_CATEGORY_KEYS = [
  "BILLS",
  "FOOD",
  "INVESTMENT",
  "SHOPPING",
  "TRANSPORT",
  "ENTERTAINMENT",
  "OTHER",
] as const satisfies readonly Category[];

/**
 * Single Source of Truth: Bảng màu Fintech hài hòa độ bão hòa cho 7 danh mục chi tiêu
 * (+ SALARY cho khoản thu để tương thích đầy đủ kiểu Record<Category, ...>).
 * Tránh hoàn toàn màu cầu vồng Tailwind 500 gắt; đảm bảo tương phản tốt trên cả Light & Dark Mode.
 */
export const CATEGORY_PALETTE: Record<Category, CategoryColorToken> = {
  BILLS: {
    label: "Hoá đơn",
    chartColor: "var(--cat-bills)",
    lightHex: "#C58B2A",
    darkHex: "#DFA648",
    dotClass: "bg-cat-bills",
    badgeClass:
      "border-[#C58B2A]/30 bg-[#C58B2A]/10 text-[#865910] dark:border-[#DFA648]/30 dark:bg-[#DFA648]/14 dark:text-[#F1C983]",
  },
  FOOD: {
    label: "Ăn uống",
    chartColor: "var(--cat-food)",
    lightHex: "#CF6346",
    darkHex: "#E27D60",
    dotClass: "bg-cat-food",
    badgeClass:
      "border-[#CF6346]/30 bg-[#CF6346]/10 text-[#943B23] dark:border-[#E27D60]/30 dark:bg-[#E27D60]/14 dark:text-[#F4B09C]",
  },
  INVESTMENT: {
    label: "Đầu tư",
    chartColor: "var(--cat-investment)",
    lightHex: "#238B82",
    darkHex: "#43B0A6",
    dotClass: "bg-cat-investment",
    badgeClass:
      "border-[#238B82]/30 bg-[#238B82]/10 text-[#16605A] dark:border-[#43B0A6]/30 dark:bg-[#43B0A6]/14 dark:text-[#8AD9D2]",
  },
  SHOPPING: {
    label: "Mua sắm",
    chartColor: "var(--cat-shopping)",
    lightHex: "#B7567D",
    darkHex: "#D2749A",
    dotClass: "bg-cat-shopping",
    badgeClass:
      "border-[#B7567D]/30 bg-[#B7567D]/10 text-[#833555] dark:border-[#D2749A]/30 dark:bg-[#D2749A]/14 dark:text-[#EBAEC6]",
  },
  TRANSPORT: {
    label: "Di chuyển",
    chartColor: "var(--cat-transport)",
    lightHex: "#3A74B2",
    darkHex: "#5C94CF",
    dotClass: "bg-cat-transport",
    badgeClass:
      "border-[#3A74B2]/30 bg-[#3A74B2]/10 text-[#245182] dark:border-[#5C94CF]/30 dark:bg-[#5C94CF]/14 dark:text-[#A2C6EC]",
  },
  ENTERTAINMENT: {
    label: "Giải trí",
    chartColor: "var(--cat-entertainment)",
    lightHex: "#715FB5",
    darkHex: "#9080CF",
    dotClass: "bg-cat-entertainment",
    badgeClass:
      "border-[#715FB5]/30 bg-[#715FB5]/10 text-[#4D3D88] dark:border-[#9080CF]/30 dark:bg-[#9080CF]/14 dark:text-[#C2B8EC]",
  },
  OTHER: {
    label: "Khác",
    chartColor: "var(--cat-other)",
    lightHex: "#667588",
    darkHex: "#8C9BAE",
    dotClass: "bg-cat-other",
    badgeClass:
      "border-[#667588]/30 bg-[#667588]/10 text-[#435061] dark:border-[#8C9BAE]/30 dark:bg-[#8C9BAE]/14 dark:text-[#BFC9D6]",
  },
  SALARY: {
    label: "Lương",
    chartColor: "var(--cat-salary)",
    lightHex: "#1E8A65",
    darkHex: "#3AB289",
    dotClass: "bg-cat-salary",
    badgeClass:
      "border-[#1E8A65]/30 bg-[#1E8A65]/10 text-[#146146] dark:border-[#3AB289]/30 dark:bg-[#3AB289]/14 dark:text-[#89DCBE]",
  },
};

/**
 * Hằng số class ngữ nghĩa dùng đồng bộ trên toàn giao diện (Light & Dark Mode).
 */
export const INCOME_TEXT_CLASS = "text-emerald-700 dark:text-emerald-400";
export const EXPENSE_TEXT_CLASS = "text-rose-700 dark:text-rose-400";
export const DELETE_BUTTON_CLASS =
  "border-rose-500/30 bg-rose-500/8 text-rose-700 hover:border-rose-500/45 hover:bg-rose-500/15 hover:text-rose-800 dark:border-rose-400/35 dark:bg-rose-500/12 dark:text-rose-300 dark:hover:border-rose-400/55 dark:hover:bg-rose-500/22 dark:hover:text-rose-200";
export const BADGE_BASE_CLASS =
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium";
/**
 * Vòng focus 2px màu accent cho điều hướng bàn phím.
 * INSET dùng cho phần tử sát mép viền navbar (vòng không bị cắt ở mép trên màn hình).
 */
export const FOCUS_RING_CLASS =
  "outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-accent-ink";
export const FOCUS_RING_INSET_CLASS =
  "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent dark:focus-visible:ring-accent-ink";
export const MONEY_VALUE_CLASS = "font-mono tabular-nums tracking-tight";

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
    badgeClass:
      "border-emerald-600/30 bg-emerald-600/10 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/14 dark:text-emerald-300",
  },
  EXPENSE: {
    label: "Khoản chi",
    sign: "-",
    textClass: EXPENSE_TEXT_CLASS,
    badgeClass:
      "border-rose-600/30 bg-rose-600/10 text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/14 dark:text-rose-300",
  },
};

/**
 * Ánh xạ đủ 8 giá trị enum Category (kế thừa trực tiếp từ CATEGORY_PALETTE để đảm bảo Single Source of Truth).
 */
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

/**
 * Ánh xạ 3 mức Priority sang nhãn Tiếng Việt và badge phân biệt rõ ở cả Light/Dark Mode.
 */
export const PRIORITY_META: Record<Priority, PriorityMeta> = {
  HIGH: {
    label: "Cao",
    dotClass: "bg-[#C2410C] dark:bg-[#E27D60]",
    badgeClass:
      "border-rose-600/30 bg-rose-600/10 text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/14 dark:text-rose-300",
  },
  MEDIUM: {
    label: "Trung bình",
    dotClass: "bg-[#A16207] dark:bg-[#DFA648]",
    badgeClass:
      "border-[#C58B2A]/35 bg-[#C58B2A]/10 text-[#865910] dark:border-[#DFA648]/30 dark:bg-[#DFA648]/14 dark:text-[#F1C983]",
  },
  LOW: {
    label: "Thấp",
    dotClass: "bg-[#78716C] dark:bg-[#8C9BAE]",
    badgeClass:
      "border-[#667588]/30 bg-[#667588]/10 text-[#435061] dark:border-[#8C9BAE]/30 dark:bg-[#8C9BAE]/14 dark:text-[#BFC9D6]",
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
