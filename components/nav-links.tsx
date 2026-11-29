"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/locale-provider";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";
import { cn } from "@/lib/utils";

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
        isBar ? "flex h-full items-stretch gap-6" : "flex flex-col gap-1 px-2",
        className,
      )}
    >
      {navItems.map(({ href, label }) => {
        const isActive =
          pathname === href || pathname.startsWith(`${href}/`);

        if (isBar) {
          return (
            <div key={href} className="relative flex h-full items-center">
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                onClick={onNavigate}
                className={cn(
                  "inline-flex h-9 items-center rounded-md px-1 text-sm whitespace-nowrap transition-colors duration-150",
                  FOCUS_RING_CLASS,
                  isActive
                    ? "font-semibold text-foreground"
                    : "font-medium text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </Link>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-1 -bottom-px h-0.5 bg-accent"
                />
              )}
            </div>
          );
        }

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "inline-flex min-h-10 items-center rounded-md border-l-2 px-3 py-2 text-sm whitespace-nowrap transition-colors duration-150",
              FOCUS_RING_CLASS,
              isActive
                ? "border-accent font-semibold text-foreground"
                : "border-transparent font-medium text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
