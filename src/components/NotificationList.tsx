"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { markAllNotificationsRead } from "@/lib/notifications/actions";

export type NotificationItem = {
  id: string;
  type:
    | "project_like"
    | "comment"
    | "reply"
    | "comment_like"
    | "follow"
    | "collab_request";
  createdAt: string;
  unread: boolean;
  actorName: string;
  actorUsername: string | null;
  projectId: string | null;
  projectTitle: string | null;
};

function hrefFor(n: NotificationItem): string {
  if (n.type === "follow")
    return n.actorUsername ? `/u/${n.actorUsername}` : "/feed";
  if (n.type === "collab_request") return "/inbox";
  return n.projectId ? `/p/${n.projectId}` : "/feed";
}

export default function NotificationList({
  items,
}: {
  items: NotificationItem[];
}) {
  const t = useTranslations("Notifications");
  const locale = useLocale();

  // Guardamos cuáles eran nuevas al entrar, para resaltarlas durante esta visita
  const [freshIds] = useState(
    () => new Set(items.filter((i) => i.unread).map((i) => i.id)),
  );

  useEffect(() => {
    if (freshIds.size > 0) void markAllNotificationsRead();
  }, [freshIds]);

  const fmt = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Madrid",
  });

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
      {items.map((n) => {
        const fresh = freshIds.has(n.id);
        return (
          <li key={n.id}>
            <Link
              href={hrefFor(n)}
              className={`flex items-start gap-3 px-4 py-3 transition hover:bg-tag/40 ${
                fresh ? "bg-tag/60" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-brand-fg"
              >
                {n.actorName.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1 text-sm">
                <strong className="font-semibold">{n.actorName}</strong>{" "}
                {t(`text.${n.type}`)}
                {n.projectTitle && (
                  <span className="font-medium"> «{n.projectTitle}»</span>
                )}
                <span className="mt-0.5 block text-xs text-muted">
                  {fmt.format(new Date(n.createdAt))}
                </span>
              </span>
              {fresh && (
                <>
                  <span
                    aria-hidden="true"
                    className="mt-2 size-2 shrink-0 rounded-full bg-brand"
                  />
                  <span className="sr-only">{t("new")}</span>
                </>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}