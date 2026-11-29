import type { Metadata } from "next";
import Link from "next/link";
import { getDict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDict(locale);
  return {
    title: t.systemPages.notFoundTitle,
    description: t.systemPages.notFoundDesc,
  };
}

export default async function NotFound() {
  const locale = await getLocale();
  const t = getDict(locale);

  return (
    <main className="flex flex-1 items-center justify-center py-12">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 text-left shadow-card sm:p-8">
        <p className="text-13 font-medium text-muted-foreground tabular-nums">
          {t.systemPages.notFoundCode}
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">
          {t.systemPages.notFoundTitle}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t.systemPages.notFoundDesc}
        </p>
        <div className="mt-6">
          <Link
            href="/dashboard"
            className={`inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
          >
            {t.systemPages.backToDashboard}
          </Link>
        </div>
      </div>
    </main>
  );
}
