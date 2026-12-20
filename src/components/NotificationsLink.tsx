import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function NotificationsLink({
  userId,
  className,
}: {
  userId: string;
  className?: string;
}) {
  const t = await getTranslations("Notifications");
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("recipient_id", userId)
    .is("read_at", null);
  const unread = count ?? 0;

  return (
    <Link
      href="/notifications"
      className={`relative inline-flex min-h-11 items-center ${className ?? "hover:text-accent"}`}
      aria-label={unread > 0 ? t("unread", { count: unread }) : t("link")}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
        <path d="M10.3 20a1.9 1.9 0 0 0 3.4 0" />
      </svg>
      {unread > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-2.5 top-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold leading-4 text-brand-fg"
        >
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}