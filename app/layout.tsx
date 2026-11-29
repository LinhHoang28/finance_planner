import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import Link from "next/link";
import { Wallet } from "lucide-react";
import { Toaster } from "sonner";
import { Container } from "@/components/container";
import { HeaderSignInLink } from "@/components/header-sign-in-link";
import { LanguageToggle } from "@/components/language-toggle";
import { LocaleProvider } from "@/components/locale-provider";
import { MobileNav } from "@/components/mobile-nav";
import { NavLinks } from "@/components/nav-links";
import { SiteFooter } from "@/components/site-footer";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { getSession } from "@/lib/dal";
import { getDict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";
import { cn } from "@/lib/utils";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-sans-ui",
});

// Khởi tạo sớm class .dark trong <head> để tránh nháy nền khi tải trang
const THEME_INIT_SCRIPT = `(function(){try{var d=document.documentElement,t=localStorage.getItem("theme")||"system",m=window.matchMedia("(prefers-color-scheme: dark)").matches,k=t==="dark"||(t==="system"&&m);d.classList.remove("light","dark");d.classList.add(k?"dark":"light");d.style.colorScheme=k?"dark":"light"}catch(e){}})();`;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDict(locale);
  return {
    title: {
      default: t.meta.title,
      template: `%s · ${t.meta.title}`,
    },
    description: t.meta.description,
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [session, locale] = await Promise.all([getSession(), getLocale()]);
  const t = getDict(locale);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        beVietnamPro.variable,
        "font-sans",
      )}
    >
      <head>
        <script
          id="theme-init"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body className="flex min-h-dvh flex-col bg-bg text-text">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <LocaleProvider locale={locale}>
            <header className="sticky top-0 z-40 h-14 border-b border-border bg-surface">
              <Container className="flex h-full items-center justify-between gap-2">
                <div className="flex h-full min-w-0 items-center gap-2 md:gap-0">
                  {session?.user && <MobileNav />}

                  <Link
                    href="/"
                    className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-md text-base font-semibold tracking-tight whitespace-nowrap text-foreground ${FOCUS_RING_CLASS}`}
                  >
                    <Wallet className="h-5 w-5" aria-hidden="true" />
                    <span>
                      Finance{" "}
                      <span className="text-accent">Planner</span>
                    </span>
                  </Link>

                  {session?.user && (
                    <nav
                      aria-label={t.nav.mainNavAria}
                      className="hidden h-full md:ml-8 md:block"
                    >
                      <NavLinks />
                    </nav>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                  <LanguageToggle />
                  <ThemeToggle />
                  {session?.user ? (
                    <UserMenu name={session.user.name} />
                  ) : (
                    <HeaderSignInLink />
                  )}
                </div>
              </Container>
            </header>

            <Container className="flex flex-1 flex-col py-6">{children}</Container>

            <SiteFooter footer={t.footer} />
            <Toaster richColors position="top-right" />
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
