"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";

export default function AppError({
  error,
  reset,
  retry,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  retry?: () => void;
}) {
  const { t } = useLocale();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center py-12">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 text-left shadow-card sm:p-8">
        <p className="text-13 font-medium text-muted-foreground">
          {t.systemPages.errorCode}
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">
          {t.systemPages.errorTitle}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t.systemPages.errorDesc}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard"
            className={`inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
          >
            {t.systemPages.backToDashboard}
          </Link>
          <button
            type="button"
            data-slot="error-retry"
            onClick={() => (retry ? retry() : reset())}
            className={`inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface-2 ${FOCUS_RING_CLASS}`}
          >
            {t.systemPages.retryBtn}
          </button>
        </div>
      </div>
    </main>
  );
}
