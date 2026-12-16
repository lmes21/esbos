"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import CollabStatusBadge, { type CollabStatus } from "@/components/CollabStatusBadge";
import { inputClass } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { sendCollabRequest } from "@/lib/collab/actions";

const btn =
    "inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-brand-fg transition hover:opacity-90 disabled:opacity-60";

export default function CollabRequestForm({
    projectId,
    loggedIn,
    initialStatus,
}: {
    projectId: string;
    loggedIn: boolean;
    initialStatus: CollabStatus | null;
}) {
    const t = useTranslations("Collab");
    const id = useId();
    const [open, setOpen] = useState(false);
    const [status, setStatus] = useState<CollabStatus | null>(initialStatus);
    const [message, setMessage] = useState("");
    const [contact, setContact] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();

    if (!loggedIn) {
        return (
            <Link href="/login" className={btn}>
                {t("loginToPropose")}
            </Link>
        );
    }

    if (status) {
        return (
            <p className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold">{t("yourRequest")}</span>
                <CollabStatusBadge status={status} />
            </p>
        );
    }

    if (!open) {
        return (
            <button type="button" onClick={() => setOpen(true)} className={btn}>
                {t("propose")}
            </button>
        );
    }

    function onSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        startTransition(async () => {
            const res = await sendCollabRequest(projectId, message, contact);
            if (res.ok) {
                setStatus("pending");
                return;
            }
            setError(
                res.error === "short"
                    ? t("errorShort")
                    : res.error === "duplicate"
                        ? t("errorDuplicate")
                        : t("errorGeneric"),
            );
        });
    }

    return (
        <form onSubmit={onSubmit} className="space-y-3">
            <div className="space-y-1">
                <label htmlFor={`${id}-msg`} className="text-sm font-medium">
                    {t("messageLabel")}
                </label>
                <textarea
                    id={`${id}-msg`}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    minLength={10}
                    maxLength={1000}
                    rows={4}
                    placeholder={t("messagePlaceholder")}
                    className={`${inputClass} text-fg`}
                />
            </div>
            <div className="space-y-1">
                <label htmlFor={`${id}-contact`} className="text-sm font-medium">
                    {t("contactLabel")}
                </label>
                <input
                    id={`${id}-contact`}
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    maxLength={200}
                    placeholder={t("contactPlaceholder")}
                    aria-describedby={`${id}-hint`}
                    className={`${inputClass} text-fg`}
                />
                <p id={`${id}-hint`} className="text-xs">
                    {t("contactHint")}
                </p>
            </div>
            {error && (
                <p role="alert" className="text-sm font-medium">
                    {error}
                </p>
            )}
            <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={pending} className={btn}>
                    {t("send")}
                </button>
                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium underline"
                >
                    {t("cancel")}
                </button>
            </div>
        </form>
    );
}