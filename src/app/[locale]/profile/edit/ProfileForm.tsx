"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { buttonClass, inputClass } from "@/components/ui";
import { DISCIPLINES } from "@/lib/disciplines";
import { updateProfile, type ProfileState } from "@/lib/profile/actions";

const initial: ProfileState = { status: "idle" };

type Props = { displayName: string; bio: string; discipline: string };

export default function ProfileForm({ displayName, bio, discipline }: Props) {
    const t = useTranslations("Profile");
    const tDisc = useTranslations("Disciplines");
    const [state, formAction, pending] = useActionState(updateProfile, initial);

    return (
        <form action={formAction} className="space-y-4">
            {state.status === "error" && (
                <p role="alert" className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
                    {t(`errors.${state.error}`)}
                </p>
            )}
            {state.status === "success" && (
                <p role="status" className="rounded-lg bg-green-100 px-3 py-2 text-sm text-green-900 dark:bg-green-950 dark:text-green-200">
                    {t("saved")}
                </p>
            )}

            <div className="space-y-1">
                <label htmlFor="displayName" className="text-sm font-medium">{t("displayName")}</label>
                <input id="displayName" name="displayName" required maxLength={60}
                    defaultValue={displayName} className={inputClass} />
            </div>

            <div className="space-y-1">
                <label htmlFor="discipline" className="text-sm font-medium">{t("discipline")}</label>
                <select id="discipline" name="discipline" defaultValue={discipline} className={inputClass}>
                    <option value="">{t("disciplineNone")}</option>
                    {DISCIPLINES.map((d) => (
                        <option key={d} value={d}>{tDisc(d)}</option>
                    ))}
                </select>
            </div>

            <div className="space-y-1">
                <label htmlFor="bio" className="text-sm font-medium">{t("bio")}</label>
                <textarea id="bio" name="bio" rows={5} maxLength={500}
                    defaultValue={bio} className={inputClass} />
                <p className="text-xs text-muted">{t("bioHint")}</p>
            </div>

            <button type="submit" disabled={pending} className={buttonClass}>{t("save")}</button>
        </form>
    );
}