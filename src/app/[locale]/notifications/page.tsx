import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import NotificationList, {
  type NotificationItem,
} from "@/components/NotificationList";
import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/user";

type Props = { params: Promise<{ locale: string }> };

type Row = {
  id: string;
  type: NotificationItem["type"];
  created_at: string;
  read_at: string | null;
  project_id: string | null;
  actor: unknown;
  project: unknown;
};

type Actor = { username: string | null; display_name: string | null };

function one<T>(value: unknown): T | null {
  if (Array.isArray(value)) return (value[0] as T) ?? null;
  return (value as T) ?? null;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Notifications");
  return { title: t("title"), robots: { index: false } };
}

export default async function NotificationsPage({ params }: Props) {
  const { locale } = await params;
  const user = await getUser();
  if (!user) redirect({ href: "/login", locale });

  const t = await getTranslations("Notifications");
  const supabase = await createClient();

  const { data } = await supabase
    .from("notifications")
    .select(
      "id, type, created_at, read_at, project_id, actor:profiles!notifications_actor_id_fkey(username, display_name), project:projects(title)",
    )
    .eq("recipient_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const items: NotificationItem[] = ((data ?? []) as unknown as Row[]).map(
    (row) => {
      const actor = one<Actor>(row.actor);
      const project = one<{ title: string | null }>(row.project);
      return {
        id: row.id,
        type: row.type,
        createdAt: row.created_at,
        unread: row.read_at === null,
        actorName: actor?.display_name || actor?.username || t("someone"),
        actorUsername: actor?.username ?? null,
        projectId: row.project_id,
        projectTitle: project?.title ?? null,
      };
    },
  );

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 sm:px-8">
      <h1 className="mb-6 font-display text-4xl uppercase tracking-tight">
        {t("title")}
      </h1>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center">
          <p className="font-display text-2xl uppercase tracking-tight">
            {t("emptyTitle")}
          </p>
          <p className="mt-2 text-sm text-muted">{t("emptyText")}</p>
        </div>
      ) : (
        <NotificationList items={items} />
      )}
    </div>
  );
}