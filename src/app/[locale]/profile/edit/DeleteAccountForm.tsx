"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { inputClass } from "@/components/ui";
import { deleteAccount, type AccountState } from "@/lib/account/actions";

const initial: AccountState = { status: "idle" };

export default function DeleteAccountForm({ username }: { username: string }) {
    const t = useTranslations("Account");
    const [state, formAction, pending] = useActionState(deleteAccount, initial);

    return (
        <details className="rounded-2xl border border-red-300 p-4 dark:border-red-900">
            <summary className="cursor-pointer font-medium text-red-700 dark:text-red-300">{t("summary")}</summary>

            <form action={formAction} className="mt-4 space-y-3">
                <p className="text-sm">{t("warning")}</p>

                {state.status === "error" && (
                    <p role="alert" className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
                        {t(`errors.${state.error}`)}
                    </p>
                )}

                <label htmlFor="confirm" className="block text-sm font-medium">
                    {t("confirmLabel", { username })}
                </label>
                <input id="confirm" name="confirm" required autoComplete="off" className={inputClass} />

                <button type="submit" disabled={pending}
                    className="rounded-full bg-red-700 px-5 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-60">
                    {t("submit")}
                </button>
            </form>
        </details>
    );
}