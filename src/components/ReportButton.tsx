"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { inputClass } from "@/components/ui";
import { createReport, type ReportState } from "@/lib/reports/actions";

const REASONS = ["spam", "inappropriate", "harassment", "copyright", "other"] as const;
const initial: ReportState = { status: "idle" };

type Props = { targetType: "project" | "comment"; targetId: string };

export default function ReportButton({ targetType, targetId }: Props) {
    const t = useTranslations("Report");
    const [state, formAction, pending] = useActionState(createReport, initial);

    if (state.status === "success") {
        return <p role="status" className="text-xs text-green-800">{t("success")}</p>;
    }

    return (
        <details className="text-xs">
            <summary className="cursor-pointer text-neutral-500 hover:underline">{t("summary")}</summary>
            <form action={formAction} className="mt-2 space-y-2 rounded-lg border border-neutral-200 p-3">
                {state.status === "error" && (
                    <p role="alert" className="text-red-700">{t(`errors.${state.error}`)}</p>
                )}
                <input type="hidden" name="targetType" value={targetType} />
                <input type="hidden" name="targetId" value={targetId} />

                <div className="space-y-1">
                    <label htmlFor={`reason-${targetId}`} className="font-medium">{t("reason")}</label>
                    <select id={`reason-${targetId}`} name="reason" required defaultValue="" className={inputClass}>
                        <option value="" disabled>{t("reasonPick")}</option>
                        {REASONS.map((r) => (
                            <option key={r} value={r}>{t(`reasons.${r}`)}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-1">
                    <label htmlFor={`details-${targetId}`} className="font-medium">{t("details")}</label>
                    <textarea id={`details-${targetId}`} name="details" rows={2} maxLength={500} className={inputClass} />
                </div>

                <button type="submit" disabled={pending}
                    className="rounded-full bg-neutral-900 px-4 py-1.5 font-medium text-white hover:bg-neutral-700 disabled:opacity-60">
                    {t("submit")}
                </button>
            </form>
        </details>
    );
}