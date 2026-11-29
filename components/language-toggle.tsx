"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n";
import { useLocale } from "@/components/locale-provider";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";

export function LanguageToggle() {
  const router = useRouter();
  const { locale, t } = useLocale();
  const [pending, startTransition] = useTransition();

  function selectLocale(next: Locale) {
    if (next === locale) return;
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    startTransition(() => {
      router.refresh();
    });
  }

  const optionClass = (active: boolean) =>
    `inline-flex h-9 cursor-pointer items-center justify-center rounded-md px-2 text-xs transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 ${FOCUS_RING_CLASS} ${
      active
        ? "font-semibold text-foreground"
        : "font-medium text-muted-foreground hover:text-foreground"
    }`;

  return (
    <div
      role="group"
      aria-label={t.nav.switchLangAria}
      className="inline-flex h-9 shrink-0 items-center"
    >
      <button
        type="button"
        data-slot="lang-option"
        disabled={pending}
        aria-pressed={locale === "vi"}
        onClick={() => selectLocale("vi")}
        className={optionClass(locale === "vi")}
      >
        VI
      </button>
      <span aria-hidden="true" className="text-xs text-muted-foreground/60 select-none">
        |
      </span>
      <button
        type="button"
        data-slot="lang-option"
        disabled={pending}
        aria-pressed={locale === "en"}
        onClick={() => selectLocale("en")}
        className={optionClass(locale === "en")}
      >
        EN
      </button>
    </div>
  );
}
