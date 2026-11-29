"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useLocale();
  const dark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t.nav.toggleTheme}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={cn(
        "h-9 w-9 shrink-0 cursor-pointer rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground dark:hover:bg-muted",
        FOCUS_RING_CLASS,
      )}
    >
      <Sun className="h-[18px] w-[18px] dark:hidden" />
      <Moon className="hidden h-[18px] w-[18px] dark:block" />
    </Button>
  );
}
