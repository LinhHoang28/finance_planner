import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Khung bố cục dùng chung cho navbar, nội dung mọi trang và footer,
 * để mép trái/phải của logo, tiêu đề và card luôn thẳng một đường.
 * Rộng tối đa 1440px, căn giữa; padding ngang 16 (mobile) / 24 (tablet) / 40 (>= 1024px).
 */
export function Container({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10",
        className,
      )}
      {...props}
    />
  );
}
