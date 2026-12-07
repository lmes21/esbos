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
      <h1 className="text-2xl font-bold">{t("reset.title")}</h1>

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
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
        <p className="text-xs text-neutral-500">{t("signup.passwordHint")}</p>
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
