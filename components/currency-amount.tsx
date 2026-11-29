import { formatVNDParts } from "@/lib/finance";
import { cn } from "@/lib/utils";

export interface CurrencyAmountProps {
  amount: number;
  /** Hiển thị dấu "+" phía trước khi amount > 0 */
  showPlus?: boolean;
  /** Ký hiệu tiền tệ hiển thị (mặc định "đ") */
  symbol?: "đ" | "₫";
  /** Sử dụng font số liệu JetBrains Mono (mặc định true) */
  mono?: boolean;
  className?: string;
  symbolClassName?: string;
}

/**
 * Hiển thị số tiền VND chuẩn Fintech:
 * - Con số chính áp dụng chặt chẽ `tabular-nums` (và `JetBrains Mono` mặc định).
 * - Đơn vị `đ` nhỏ hơn (`0.75em`), mảnh hơn (`font-weight: 400`) và dịu màu hơn (`opacity: 0.65`).
 */
export function CurrencyAmount({
  amount,
  showPlus = false,
  symbol = "đ",
  mono = true,
  className,
  symbolClassName,
}: CurrencyAmountProps) {
  const { isNegative, digits } = formatVNDParts(amount);
  const prefix = isNegative ? "-" : showPlus && amount > 0 ? "+" : "";

  return (
    <span
      className={cn(
        mono ? "font-numeric" : "tabular-nums",
        "inline-flex items-baseline whitespace-nowrap",
        className,
      )}
    >
      <span>
        {prefix}
        {digits}
      </span>
      <span className={cn("vnd-symbol", symbolClassName)}>{symbol}</span>
    </span>
  );
}
