"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/locale-provider";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";

/** Ẩn nút "Đăng nhập" thứ hai trên navbar khi người dùng đang ở trang /login. */
export function HeaderSignInLink() {
  const pathname = usePathname();
  const { t } = useLocale();

  if (pathname === "/login" || pathname.startsWith("/login/")) {
    return null;
  }

  return (
    <Link
      href="/login"
      className={`inline-flex h-9 shrink-0 items-center rounded-lg bg-accent px-3 text-13 font-medium whitespace-nowrap text-accent-foreground transition-colors duration-150 hover:bg-accent-hover sm:px-4 ${FOCUS_RING_CLASS}`}
    >
      {t.nav.signIn}
    </Link>
  );
}
