import { useTranslations } from "next-intl";

export type CollabStatus = "pending" | "accepted" | "declined";

const styles: Record<CollabStatus, string> = {
    pending: "border border-line bg-surface text-fg",
    accepted: "bg-brand text-brand-fg",
    declined: "border border-line text-muted",
};

export default function CollabStatusBadge({ status }: { status: CollabStatus }) {
    const t = useTranslations("Collab");
    const label = {
        pending: t("statusPending"),
        accepted: t("statusAccepted"),
        declined: t("statusDeclined"),
    }[status];
    return (
        <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}>{label}</span>
    );
}