"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FOCUS_RING_CLASS } from "@/lib/ui-labels";

type LoginField = "name" | "email" | "password";

function pickErrorField(
  msg: string,
  isSignUp: boolean,
  name: string,
  email: string,
): LoginField {
  if (isSignUp && (!name || /\bname\b|họ tên/i.test(msg))) {
    return "name";
  }
  if (
    !email ||
    !email.includes("@") ||
    (/(email|user already exists|user not found)/i.test(msg) &&
      !/password|mật khẩu/i.test(msg))
  ) {
    return "email";
  }
  return "password";
}

export default function LoginPage() {
  const router = useRouter();
  const { t } = useLocale();
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<LoginField>("password");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const label = isSignUp ? t.login.tabSignUp : t.login.tabSignIn;

  function switchMode(nextSignUp: boolean) {
    setIsSignUp(nextSignUp);
    setError("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // không xoá form khi báo lỗi
    setError("");
    setSubmitting(true);
    try {
      const data = new FormData(e.currentTarget);
      const email = String(data.get("email") ?? "").trim();
      const password = String(data.get("password") ?? "");
      const name = String(data.get("name") ?? "").trim();
      const { error } = isSignUp
        ? await authClient.signUp.email({ email, password, name })
        : await authClient.signIn.email({ email, password });
      if (error) {
        const msg = error.message ?? t.login.defaultError;
        setErrorField(pickErrorField(msg, isSignUp, name, email));
        setError(msg);
        return;
      }
      router.push("/transactions");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  const tabClass = (active: boolean) =>
    `-mb-px inline-flex min-h-10 cursor-pointer items-center justify-center border-b-2 px-2 py-2 text-sm transition-colors ${FOCUS_RING_CLASS} ${
      active
        ? "border-accent font-semibold text-foreground dark:border-accent-ink"
        : "border-transparent font-medium text-muted-foreground hover:text-foreground"
    }`;

  const nameErr = isSignUp && error && errorField === "name" ? error : "";
  const emailErr = error && errorField === "email" ? error : "";
  const passwordErr = error && errorField === "password" ? error : "";

  return (
    <div className="flex flex-1 items-center justify-center py-8">
      <Card className="mx-auto w-full max-w-[420px] rounded-2xl border border-border bg-card ring-0 [--card-spacing:--spacing(6)]">
        <CardHeader className="space-y-4">
          <div className="space-y-1">
            <CardTitle className="text-xl font-semibold text-foreground">
              {isSignUp ? t.login.signUpTitle : t.login.signInTitle}
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {isSignUp ? t.login.signUpDesc : t.login.signInDesc}
            </CardDescription>
          </div>

          <div
            role="tablist"
            aria-label={t.login.authModeAria}
            className="grid grid-cols-2 border-b border-border"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isSignUp}
              data-slot="tab-trigger"
              onClick={() => switchMode(false)}
              className={tabClass(!isSignUp)}
            >
              {t.login.tabSignIn}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignUp}
              data-slot="tab-trigger"
              onClick={() => switchMode(true)}
              className={tabClass(isSignUp)}
            >
              {t.login.tabSignUp}
            </button>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <form onSubmit={handleSubmit} className="grid gap-4">
            {isSignUp && (
              <div className="grid gap-1.5">
                <label
                  htmlFor="login-name"
                  className="text-13 font-medium text-foreground"
                >
                  {t.login.fullNameLabel}
                </label>
                <input
                  id="login-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  aria-invalid={Boolean(nameErr)}
                  placeholder={t.login.fullNamePlaceholder}
                  className={`h-10 w-full rounded-md placeholder:text-slate-500 dark:placeholder:text-zinc-400 ${
                    nameErr ? "border-danger" : ""
                  }`}
                />
                {nameErr && (
                  <p role="alert" className="text-13 text-danger">
                    {nameErr}
                  </p>
                )}
              </div>
            )}

            <div className="grid gap-1.5">
              <label
                htmlFor="login-email"
                className="text-13 font-medium text-foreground"
              >
                {t.login.emailLabel}
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                aria-invalid={Boolean(emailErr)}
                placeholder={t.login.emailPlaceholder}
                className={`h-10 w-full rounded-md placeholder:text-slate-500 dark:placeholder:text-zinc-400 ${
                  emailErr ? "border-danger" : ""
                }`}
              />
              {emailErr && (
                <p role="alert" className="text-13 text-danger">
                  {emailErr}
                </p>
              )}
            </div>

            <div className="grid gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="text-13 font-medium text-foreground"
                >
                  {t.login.passwordLabel}
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    data-slot="forgot-password"
                    onClick={() => toast.info(t.login.forgotPasswordNotice)}
                    className={`-my-1.5 inline-flex min-h-9 cursor-pointer items-center rounded-md px-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:underline ${FOCUS_RING_CLASS}`}
                  >
                    {t.login.forgotPassword}
                  </button>
                )}
              </div>

              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  aria-invalid={Boolean(passwordErr)}
                  placeholder={t.login.passwordPlaceholder}
                  className={`h-10 w-full rounded-md pr-10 placeholder:text-slate-500 dark:placeholder:text-zinc-400 ${
                    passwordErr ? "border-danger" : ""
                  }`}
                />
                <button
                  type="button"
                  data-slot="password-toggle"
                  aria-label={
                    showPassword
                      ? t.login.hidePasswordAria
                      : t.login.showPasswordAria
                  }
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={`absolute top-1/2 right-0.5 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground ${FOCUS_RING_CLASS}`}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {passwordErr && (
                <p role="alert" className="text-13 text-danger">
                  {passwordErr}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className={`mt-1 h-10 w-full cursor-pointer rounded-lg bg-accent font-medium text-accent-foreground hover:bg-accent-hover ${FOCUS_RING_CLASS}`}
            >
              {submitting ? t.login.submitting : label}
            </Button>
          </form>

          <div className="relative flex items-center">
            <div className="grow border-t border-border" />
            <span className="mx-3 shrink-0 text-xs text-muted-foreground">
              {t.login.orContinueWith}
            </span>
            <div className="grow border-t border-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            className={`h-10 w-full cursor-pointer gap-2 rounded-lg border-border bg-surface font-medium text-foreground hover:bg-muted ${FOCUS_RING_CLASS}`}
            onClick={() =>
              authClient.signIn.social({
                provider: "github",
                callbackURL: "/transactions",
              })
            }
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 fill-current"
              aria-hidden="true"
            >
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.93.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.07 11.07 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
            <span>{t.login.githubSignIn}</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
