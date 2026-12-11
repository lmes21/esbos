"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { buttonClass, inputClass } from "@/components/ui";
import { resetPassword, type AuthState } from "@/lib/auth/actions";

const initial: AuthState = { status: "idle" };

export default function ResetPasswordForm() {
  const t = useTranslations("Auth");
  const [state, formAction, pending] = useActionState(resetPassword, initial);

  return (
    <form action={formAction} className="space-y-4">
      <h1 className="font-display text-4xl uppercase tracking-tight">{t("reset.title")}</h1>

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
        >
          {t(`errors.${state.error}`)}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="password" className="text-sm font-medium">
          {t("reset.password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          className={inputClass}
        />
        <p className="text-xs text-muted">{t("signup.passwordHint")}</p>
      </div>

      <div className="space-y-1">
        <label htmlFor="confirm" className="text-sm font-medium">
          {t("reset.confirm")}
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          className={inputClass}
        />
      </div>

      <button type="submit" disabled={pending} className={buttonClass}>
        {t("reset.submit")}
      </button>
    </form>
  );
}
