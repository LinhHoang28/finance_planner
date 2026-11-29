"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";
import { cn } from "@/lib/utils";

export function SignOutButton() {
  const router = useRouter();
  const { t } = useLocale();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);
    try {
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      disabled={pending}
      onClick={handleSignOut}
      className={cn(
        "h-9 w-full cursor-pointer justify-start gap-2 rounded-md px-3 text-sm font-medium whitespace-nowrap text-foreground hover:text-expense",
        FOCUS_RING_CLASS,
      )}
    >
      <LogOut className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span>{t.nav.signOut}</span>
    </Button>
  );
}
