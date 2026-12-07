"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { buttonClass, inputClass } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { login, type AuthState } from "@/lib/auth/actions";

const initial: AuthState = { status: "idle" };

export default function LoginForm() {
    const t = useTranslations("Auth");
    const [state, formAction, pending] = useActionState(login, initial);
    const values = state.status === "error" ? state.values : undefined;

    return (
      <form action={formAction} className="space-y-4">
        <h1 className="text-2xl font-bold">{t("login.title")}</h1>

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

        <div className="space-y-1">
          <label htmlFor="password" className="text-sm font-medium">
            {t("signup.password")}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className={inputClass}
          />
        </div>

        <p className="text-right text-sm">
          <Link href="/forgot-password" className="underline">
            {t("login.forgot")}
          </Link>
        </p>
        
        <button type="submit" disabled={pending} className={buttonClass}>
          {t("login.submit")}
        </button>

        <p className="text-center text-sm text-neutral-600">
          {t("login.noAccount")}{" "}
          <Link href="/signup" className="font-medium underline">
            {t("login.goSignup")}
          </Link>
        </p>
      </form>
    );
}