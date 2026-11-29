import Link from "next/link";
import { HomePreview } from "@/components/home-preview";
import { getSession } from "@/lib/dal";
import { getDict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

const HOME_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

export default async function Home() {
  const [session, locale] = await Promise.all([getSession(), getLocale()]);
  const t = getDict(locale);
  const isLoggedIn = Boolean(session?.user);

  const features = [
    {
      index: "01",
      href: "/dashboard",
      title: t.home.features.dashboardTitle,
      description: t.home.features.dashboardDesc,
    },
    {
      index: "02",
      href: "/transactions",
      title: t.home.features.transactionsTitle,
      description: t.home.features.transactionsDesc,
    },
    {
      index: "03",
      href: "/wishlist",
      title: t.home.features.wishlistTitle,
      description: t.home.features.wishlistDesc,
    },
  ] as const;

  return (
    <main className="flex flex-1 flex-col pt-10 pb-14">
      <section className="grid grid-cols-1 items-center lg:grid-cols-[5fr_7fr] lg:gap-12 xl:gap-16">
        <div className="text-left">
          <h1 className="max-w-[16ch] text-4xl leading-[1.15] font-semibold tracking-[-0.015em] text-foreground lg:text-6xl">
            {t.home.heroPrefix}
          </h1>

          <p className="mt-4 max-w-[52ch] text-base leading-[1.6] text-muted-foreground">
            {t.home.heroDescription}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            {isLoggedIn ? (
              <>
                <Link
                  href="/dashboard"
                  className={`inline-flex h-11 items-center rounded-lg bg-accent px-5 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover ${HOME_FOCUS_RING}`}
                >
                  {t.home.ctaEnterDashboard}
                </Link>
                <Link
                  href="/transactions"
                  className={`inline-flex h-11 items-center rounded-md px-1 text-sm font-medium text-foreground transition-colors duration-150 hover:text-accent hover:underline ${HOME_FOCUS_RING}`}
                >
                  {t.home.ctaLogTransaction}
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`inline-flex h-11 items-center rounded-lg bg-accent px-5 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover ${HOME_FOCUS_RING}`}
                >
                  {t.home.ctaGetStarted}
                </Link>
                <Link
                  href="/dashboard"
                  className={`inline-flex h-11 items-center rounded-md px-1 text-sm font-medium text-foreground transition-colors duration-150 hover:text-accent hover:underline ${HOME_FOCUS_RING}`}
                >
                  {t.home.ctaViewDashboard}
                </Link>
              </>
            )}
          </div>
        </div>

        <HomePreview t={t} />
      </section>

      <section aria-label={t.home.featuresAria} className="mt-16">
        {features.map(({ index, href, title, description }) => (
          <Link
            key={href}
            href={href}
            className={`group grid grid-cols-1 gap-2 rounded-sm border-t border-border py-6 transition-colors duration-150 last:border-b md:grid-cols-[56px_240px_1fr] md:items-baseline md:gap-6 ${HOME_FOCUS_RING}`}
          >
            <span className="text-13 text-muted-foreground tabular-nums">
              {index}
            </span>

            <h2 className="text-base font-semibold text-foreground transition-colors duration-150 group-hover:text-accent group-focus-visible:text-accent">
              {title}
            </h2>

            <div className="flex items-baseline justify-between gap-4">
              <p className="max-w-[60ch] text-sm text-muted-foreground">
                {description}
              </p>
              <span
                aria-hidden="true"
                className="shrink-0 text-sm text-accent opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                →
              </span>
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}
