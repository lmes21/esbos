"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import CollabStatusBadge, { type CollabStatus } from "@/components/CollabStatusBadge";
import { respondCollabRequest } from "@/lib/collab/actions";

export default function RequestActions({
    requestId,
    initialStatus,
}: {
    requestId: string;
    initialStatus: CollabStatus;
}) {
    const t = useTranslations("Collab");
    const [status, setStatus] = useState<CollabStatus>(initialStatus);
    const [failed, setFailed] = useState(false);
    const [pending, startTransition] = useTransition();

    if (status !== "pending") return <CollabStatusBadge status={status} />;

    function respond(accept: boolean) {
        setFailed(false);
        startTransition(async () => {
            const res = await respondCollabRequest(requestId, accept);
            if (res.ok) setStatus(accept ? "accepted" : "declined");
            else setFailed(true);
        });
    }

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    disabled={pending}
                    onClick={() => respond(true)}
                    className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-brand-fg hover:opacity-90 disabled:opacity-60"
                >
                    {t("accept")}
                </button>
                <button
                    type="button"
                    disabled={pending}
                    onClick={() => respond(false)}
                    className="inline-flex min-h-11 items-center rounded-full border border-muted/60 bg-surface px-5 text-sm font-semibold text-fg hover:border-accent disabled:opacity-60"
                >
                    {t("decline")}
                </button>
            </div>
            {failed && (
                <p role="alert" className="text-sm text-muted">
                    {t("errorGeneric")}
                </p>
            )}
        </div>
    );
}