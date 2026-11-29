import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDict(locale);
  return {
    title: t.meta.loginTitle,
    description: t.meta.loginDescription,
  };
}

export default function LoginLayout({ children }: LayoutProps<"/login">) {
  return children;
}
