"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useLocale } from "@/components/locale-provider";
import { NavLinks } from "@/components/nav-links";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";

/** Nút hamburger + ngăn kéo menu cho màn hình < 768px. */
export function MobileNav() {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <button
          type="button"
          data-slot="mobile-nav-trigger"
          aria-label={t.nav.openMenu}
          className={`-ml-2 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors duration-150 hover:bg-surface-2 md:hidden ${FOCUS_RING_CLASS}`}
        >
          <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-sm outline-none"
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-border pr-2 pl-4">
            <DialogPrimitive.Title className="text-base font-semibold">
              Finance{" "}
              <span className="text-accent">Planner</span>
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <button
                type="button"
                data-slot="mobile-nav-close"
                aria-label={t.nav.closeMenu}
                className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-surface-2 hover:text-foreground ${FOCUS_RING_CLASS}`}
              >
                <X className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            </DialogPrimitive.Close>
          </div>

          <nav aria-label={t.nav.mobileNavAria} className="py-2">
            <NavLinks variant="drawer" onNavigate={() => setOpen(false)} />
          </nav>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
