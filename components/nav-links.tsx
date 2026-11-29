"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/locale-provider";
import { FOCUS_RING_INSET_CLASS } from "@/lib/ui-labels";
import { cn } from "@/lib/utils";

/**
 * variant "bar": menu ngang trên navbar, mục đang chọn có gạch chân 2px accent sát mép dưới.
 * variant "drawer": danh sách dọc trong ngăn kéo mobile.
 */
export function NavLinks({
  className,
  variant = "bar",
  onNavigate,
}: {
  className?: string;
  variant?: "bar" | "drawer";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { t } = useLocale();
  const isBar = variant === "bar";

  const navItems = [
    { href: "/dashboard", label: t.nav.dashboard },
    { href: "/transactions", label: t.nav.transactions },
    { href: "/wishlist", label: t.nav.wishlist },
  ] as const;

  return (
    <div
      className={cn(
        isBar ? "flex h-full items-stretch gap-6" : "flex flex-col",
        className,
      )}
    >
      {navItems.map(({ href, label }) => {
        const isActive =
          pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "text-sm whitespace-nowrap transition-colors",
              FOCUS_RING_INSET_CLASS,
              isBar
                ? "relative -mx-1 inline-flex items-center rounded-sm px-1"
                : "border-l-2 px-4 py-3",
              isBar &&
                isActive &&
                "after:absolute after:inset-x-1 after:-bottom-px after:h-0.5 after:bg-accent dark:after:bg-accent-ink",
              !isBar && (isActive ? "border-accent dark:border-accent-ink" : "border-transparent"),
              isActive
                ? "font-semibold text-foreground"
                : "font-medium text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
