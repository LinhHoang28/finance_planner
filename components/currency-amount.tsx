import { formatVNDParts } from "@/lib/finance";
import { cn } from "@/lib/utils";

export interface CurrencyAmountProps {
  amount: number;
  showPlus?: boolean;
  symbol?: "đ" | "₫";
  className?: string;
  symbolClassName?: string;
}

export function CurrencyAmount({
  amount,
  showPlus = false,
  symbol = "đ",
  className,
  symbolClassName,
}: CurrencyAmountProps) {
  const { isNegative, digits } = formatVNDParts(amount);
  const prefix = isNegative ? "-" : showPlus && amount > 0 ? "+" : "";

  return (
    <span
      className={cn(
        "inline-flex items-baseline whitespace-nowrap tabular-nums",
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
