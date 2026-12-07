"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { buttonClass, inputClass } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { requestPasswordReset, type AuthState } from "@/lib/auth/actions";

const initial: AuthState = { status: "idle" };

export default function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    initial,
  );
  const values = state.status === "error" ? state.values : undefined;

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{t("forgot.successTitle")}</h1>
        <p className="text-neutral-700">{t("forgot.successText")}</p>
        <Link
          href="/login"
          className="block text-center text-sm font-medium underline"
        >
          {t("forgot.backToLogin")}
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <h1 className="text-2xl font-bold">{t("forgot.title")}</h1>
      <p className="text-sm text-neutral-600">{t("forgot.intro")}</p>

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {t(`errors.${state.error}`)}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="email" className="text-sm font-medium">
          {t("signup.email")}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={values?.email}
          className={inputClass}
        />
      </div>

      <button type="submit" disabled={pending} className={buttonClass}>
        {t("forgot.submit")}
      </button>

      <p className="text-center text-sm text-neutral-600">
        <Link href="/login" className="font-medium underline">
          {t("forgot.backToLogin")}
        </Link>
      </p>
    </form>
  );
}
