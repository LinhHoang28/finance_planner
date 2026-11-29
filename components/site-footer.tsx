import { Container } from "@/components/container";
import type { Dictionary } from "@/lib/i18n";

export function SiteFooter({ footer }: { footer: Dictionary["footer"] }) {
  return (
    <footer className="mt-auto border-t border-border bg-bg">
      <Container className="flex flex-col gap-2 py-6 text-left text-13 text-muted-foreground">
        <div className="font-medium text-text">{footer.project}</div>

        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>{footer.leftLine}</span>
          <span className="tabular-nums">{footer.copyright}</span>
        </div>
      </Container>
    </footer>
  );
}
