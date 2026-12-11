"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { errorBoxClass, inputClass, pillPrimary } from "@/components/ui";
import { addComment, type CommentState } from "@/lib/comments/actions";

const initial: CommentState = { status: "idle" };

export default function CommentForm({ projectId }: { projectId: string }) {
    const t = useTranslations("Comments");
    const [state, formAction, pending] = useActionState(addComment, initial);
    const body = state.status === "error" ? state.body : undefined;

    return (
        <form action={formAction} className="space-y-2">
            {state.status === "error" && (
                <p role="alert" className={errorBoxClass}>
                    {t(`errors.${state.error}`)}
                </p>
            )}
            <input type="hidden" name="projectId" value={projectId} />
            <label htmlFor="body" className="text-sm font-medium">{t("label")}</label>
            <textarea id="body" name="body" required rows={3} maxLength={1000}
                defaultValue={body} className={inputClass} />
            <button type="submit" disabled={pending} className={`${pillPrimary} disabled:opacity-60`}>
                {t("submit")}
            </button>
        </form>
    );
}