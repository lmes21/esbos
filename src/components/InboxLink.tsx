import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function InboxLink({ userId, className }: { userId: string; className?: string }) {
    const t = await getTranslations("Collab");
    const supabase = await createClient();
    const { count } = await supabase
        .from("collab_requests")
        .select("*", { count: "exact", head: true })
        .eq("recipient_id", userId)
        .eq("status", "pending");
    const pending = count ?? 0;

    return (
        <Link
            href="/inbox"
            className={className ?? "hover:text-accent"}
            aria-label={pending > 0 ? t("inboxPending", { count: pending }) : undefined}
        >
            {t("inboxLink")}
            {pending > 0 && (
                <span
                    aria-hidden="true"
                    className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-semibold text-brand-fg"
                >
                    {pending}
                </span>
            )}
        </Link>
    );
}