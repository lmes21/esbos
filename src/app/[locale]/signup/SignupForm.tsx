"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { buttonClass, inputClass } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { signup, type AuthState } from "@/lib/auth/actions";

const initial: AuthState = { status: "idle" };

export default function SignupForm() {
    const t = useTranslations("Auth");
    const [state, formAction, pending] = useActionState(signup, initial);
    const values = state.status === "error" ? state.values : undefined;

    if (state.status === "success") {
        return (
            <div role="status" className="space-y-2 text-center">
                <h1 className="text-2xl font-bold">{t("signup.successTitle")}</h1>
                <p className="text-neutral-600">{t("signup.successText")}</p>
            </div>
        );
    }

    return (
        <form action={formAction} className="space-y-4">
            <h1 className="text-2xl font-bold">{t("signup.title")}</h1>

            {state.status === "error" && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {t(`errors.${state.error}`)}
                </p>
            )}

            <div className="space-y-1">
                <label htmlFor="displayName" className="text-sm font-medium">
                    {t("signup.displayName")}
                </label>
                <input id="displayName" name="displayName" required maxLength={60}
                    autoComplete="name" defaultValue={values?.displayName} className={inputClass} />
            </div>

            <div className="space-y-1">
                <label htmlFor="username" className="text-sm font-medium">
                    {t("signup.username")}
                </label>
                <input id="username" name="username" required minLength={3} maxLength={20}
                    pattern="[a-zA-Z0-9_]{3,20}" autoComplete="username"
                    defaultValue={values?.username} className={inputClass} />
                <p className="text-xs text-neutral-500">{t("signup.usernameHint")}</p>
            </div>

            <div className="space-y-1">
                <label htmlFor="email" className="text-sm font-medium">
                    {t("signup.email")}
                </label>
                <input id="email" name="email" type="email" required autoComplete="email"
                    defaultValue={values?.email} className={inputClass} />
            </div>

            <div className="space-y-1">
                <label htmlFor="password" className="text-sm font-medium">
                    {t("signup.password")}
                </label>
                <input id="password" name="password" type="password" required minLength={8}
                    maxLength={72} autoComplete="new-password" className={inputClass} />
                <p className="text-xs text-neutral-500">{t("signup.passwordHint")}</p>
            </div>

            <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="ageConfirmed" required className="mt-1" />
                <span>{t("signup.ageConfirmed")}</span>
            </label>

            <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="acceptTerms" required className="mt-1" />
                <span>
                    {t.rich("signup.acceptTerms", {
                        rules: (chunks) => (
                            <Link href="/rules" target="_blank" className="underline">{chunks}</Link>
                        ),
                        privacy: (chunks) => (
                            <Link href="/privacy" target="_blank" className="underline">{chunks}</Link>
                        ),
                    })}
                </span>
            </label>

            <button type="submit" disabled={pending} className={buttonClass}>
                {t("signup.submit")}
            </button>

            <p className="text-center text-sm text-neutral-600">
                {t("signup.haveAccount")}{" "}
                <Link href="/login" className="font-medium underline">
                    {t("signup.goLogin")}
                </Link>
            </p>
        </form>
    );
}