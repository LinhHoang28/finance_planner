import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";
import { Wallet } from "lucide-react";
import { Toaster } from "sonner";
import { Container } from "@/components/container";
import { HeaderSignInLink } from "@/components/header-sign-in-link";
import { LanguageToggle } from "@/components/language-toggle";
import { LocaleProvider } from "@/components/locale-provider";
import { MobileNav } from "@/components/mobile-nav";
import { NavLinks } from "@/components/nav-links";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { getSession } from "@/lib/dal";
import { getDict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";
import { cn } from "@/lib/utils";
import "./globals.css";

// Một họ chữ sans duy nhất cho toàn giao diện (kể cả số tiền, dùng tabular-nums).
// Chỉ nạp 3 độ đậm: 400 nội dung, 500 nhãn, 600 tiêu đề.
const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-sans-ui",
});

export const metadata: Metadata = {
  title: "Finance Planner",
  description: "Ứng dụng quản lý chi tiêu cá nhân",
};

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
        plexSans.variable,
        "font-sans",
      )}
    >
      <body className="flex min-h-dvh flex-col bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <LocaleProvider locale={locale}>
            {/* Navbar 56px: nền + viền chạy hết chiều ngang, nội dung nằm trong Container */}
            <header className="sticky top-0 z-40 h-14 border-b border-border bg-surface">
              <Container className="flex h-full items-center justify-between gap-2">
                <div className="flex h-full min-w-0 items-center gap-2">
                  {session?.user && <MobileNav />}

                  <Link
                    href="/"
                    className={`inline-flex shrink-0 items-center gap-2 rounded-md text-base font-semibold tracking-tight whitespace-nowrap text-foreground ${FOCUS_RING_CLASS}`}
                  >
                    <Wallet className="h-5 w-5" aria-hidden="true" />
                    <span>
                      Finance{" "}
                      <span className="text-accent-ink">Planner</span>
                    </span>
                  </Link>

                  {session?.user && (
                    <nav
                      aria-label={t.nav.mainNavAria}
                      className="hidden h-full md:ml-6 md:block"
                    >
                      <NavLinks />
                    </nav>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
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

            <footer className="mt-6 border-t border-border">
              <Container className="flex items-center justify-between gap-4 py-6 text-xs text-muted-foreground">
                <span>Finance Planner</span>
                <span className="tabular-nums">© {new Date().getFullYear()}</span>
              </Container>
            </footer>
            <Toaster richColors position="top-right" />
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
