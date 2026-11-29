import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  LayoutDashboard,
  Target,
} from "lucide-react";
import { getSession } from "@/lib/dal";
import { getDict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";

export default async function Home() {
  const [session, locale] = await Promise.all([getSession(), getLocale()]);
  const t = getDict(locale);
  const isLoggedIn = Boolean(session?.user);

  const features = [
    {
      href: "/dashboard",
      title: t.home.features.dashboardTitle,
      description: t.home.features.dashboardDesc,
      icon: LayoutDashboard,
    },
    {
      href: "/transactions",
      title: t.home.features.transactionsTitle,
      description: t.home.features.transactionsDesc,
      icon: ArrowLeftRight,
    },
    {
      href: "/wishlist",
      title: t.home.features.wishlistTitle,
      description: t.home.features.wishlistDesc,
      icon: Target,
    },
  ] as const;

  return (
    <main className="flex flex-1 flex-col justify-center gap-12 py-12 sm:gap-16 sm:py-16">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <p className="inline-flex items-center rounded-md border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          {isLoggedIn
            ? `${t.home.welcomeBack} ${session?.user.name}`
            : t.home.badgeGuest}
        </p>

        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-6xl">
          {t.home.heroPrefix}{" "}
          <span className="text-accent-ink">Finance Planner</span>
        </h1>

        <p className="mt-4 max-w-[60ch] text-base text-muted-foreground">
          {t.home.heroDescription}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className={`inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
            >
              <span>{t.home.ctaEnterDashboard}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={`inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
              >
                <span>{t.home.ctaGetStarted}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/dashboard"
                className={`inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted ${FOCUS_RING_CLASS}`}
              >
                <span>{t.home.ctaViewDashboard}</span>
              </Link>
            </>
          )}
        </div>
      </section>

      <section
        aria-label={t.home.featuresAria}
        className="grid auto-rows-fr gap-6 md:grid-cols-3"
      >
        {features.map(({ href, title, description, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`glass-card group flex h-full flex-col justify-between gap-5 transition-colors hover:border-input ${FOCUS_RING_CLASS}`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-muted-foreground">
                <Icon
                  className="h-5 w-5 text-accent-ink"
                  aria-hidden="true"
                />
                <ArrowUpRight
                  className="h-4 w-4 transition-colors group-hover:text-foreground"
                  aria-hidden="true"
                />
              </div>

              <h2 className="text-base font-semibold text-foreground">
                {title}
              </h2>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>

            <span className="inline-flex items-center gap-1 text-13 font-medium text-accent-ink group-hover:underline">
              <span>{t.home.exploreNow}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}
