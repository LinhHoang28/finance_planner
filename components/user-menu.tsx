"use client";

import { ChevronDown } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useLocale } from "@/components/locale-provider";
import { SignOutButton } from "@/components/sign-out-button";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";

export function UserMenu({ name }: { name: string }) {
  const { t } = useLocale();
  const initial = (Array.from(name.trim())[0] ?? "?").toUpperCase();

  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          data-slot="user-menu-trigger"
          aria-label={`${t.nav.hello} ${name}`}
          className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-md px-1.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface-2 md:px-2 ${FOCUS_RING_CLASS}`}
        >
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-surface-2 text-xs font-medium text-foreground"
          >
            {initial}
          </span>
          <span className="hidden max-w-[144px] truncate md:inline">{name}</span>
          <ChevronDown
            className="hidden h-4 w-4 shrink-0 text-muted-foreground md:block"
            aria-hidden="true"
          />
        </button>
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="end"
          sideOffset={8}
          className="z-50 w-56 rounded-xl border border-border bg-surface p-1 text-sm text-foreground shadow-sm outline-none"
        >
          <p
            className="truncate px-3 py-2 text-13 text-muted-foreground"
            title={name}
          >
            {name}
          </p>
          <div role="separator" className="my-1 h-px bg-border" />
          <SignOutButton />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
