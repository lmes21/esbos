import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import Avatar from "@/components/Avatar";
import CollabStatusBadge, { type CollabStatus } from "@/components/CollabStatusBadge";
import RequestActions from "@/components/RequestActions";
import { Link, redirect } from "@/i18n/navigation";
import { avatarUrl } from "@/lib/avatar";
import { createClient } from "@/lib/supabase/server";
import EmptyState from "@/components/EmptyState";
import { pillGhost } from "@/components/ui";
import { getUser } from "@/lib/supabase/user";

type Person = { username: string; display_name: string; avatar_path: string | null };
type Row = {
    id: string;
    message: string;
    contact: string | null;
    status: CollabStatus;
    created_at: string;
    project: { id: string; title: string };
    sender: Person;
    recipient: Person;
};

const SELECT =
    "id, message, contact, status, created_at, project:projects(id, title), sender:profiles!sender_id(username, display_name, avatar_path), recipient:profiles!recipient_id(username, display_name, avatar_path)";

export default async function InboxPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations("Collab");
    const tStates = await getTranslations("States");
    const format = await getFormatter();

    const supabase = await createClient();
    const user = await getUser();
    if (!user) return redirect({ href: "/login", locale });

    const [receivedRes, sentRes] = await Promise.all([
        supabase.from("collab_requests").select(SELECT).eq("recipient_id", user.id).order("created_at", { ascending: false }),
        supabase.from("collab_requests").select(SELECT).eq("sender_id", user.id).order("created_at", { ascending: false }),
    ]);
    const order = { pending: 0, accepted: 1, declined: 2 } as const;
    const received = ((receivedRes.data ?? []) as unknown as Row[]).sort(
        (a, b) => order[a.status] - order[b.status],
    );
    const sent = (sentRes.data ?? []) as unknown as Row[];

    const date = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium" });

    return (
      <main className="mx-auto max-w-3xl space-y-12 px-4 py-10 sm:px-8">
        <h1 className="font-display text-5xl uppercase tracking-tight sm:text-6xl">
          {t("inboxTitle")}
        </h1>

        <section aria-labelledby="received-title" className="space-y-4">
          <h2
            id="received-title"
            className="font-display text-3xl uppercase tracking-tight"
          >
            {t("received")}
          </h2>
          {received.length === 0 ? (
            <EmptyState
              compact
              variant="letter"
              title={tStates("inboxReceivedTitle")}
              text={t("emptyReceived")}
            />
          ) : (
            <ul className="space-y-4">
              {received.map((r) => (
                <li
                  key={r.id}
                  className="space-y-3 rounded-3xl border border-line bg-surface p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={`/u/${r.sender.username}`}
                      className="flex items-center gap-3 font-semibold hover:text-accent"
                    >
                      <Avatar
                        url={avatarUrl(r.sender.avatar_path)}
                        name={r.sender.display_name}
                        size={36}
                      />
                      {t("from", { name: r.sender.display_name })}
                    </Link>
                    <span className="text-xs text-muted">
                      {date(r.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-muted">
                    {t("toProject")}{" "}
                    <Link
                      href={`/p/${r.project.id}`}
                      className="font-medium text-fg underline hover:text-accent"
                    >
                      {r.project.title}
                    </Link>
                  </p>
                  <p className="whitespace-pre-line break-words leading-relaxed">
                    {r.message}
                  </p>
                  {r.contact && (
                    <p className="text-sm">
                      <span className="font-semibold">{t("contact")}:</span>{" "}
                      {r.contact}
                    </p>
                  )}
                  <RequestActions requestId={r.id} initialStatus={r.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="sent-title" className="space-y-4">
          <h2
            id="sent-title"
            className="font-display text-3xl uppercase tracking-tight"
          >
            {t("sentTitle")}
          </h2>
          {sent.length === 0 ? (
            <EmptyState
              compact
              variant="letter"
              title={tStates("inboxSentTitle")}
              text={t("emptySent")}
              action={
                <Link href="/feed" className={pillGhost}>
                  {tStates("savedCta")}
                </Link>
              }
            />
          ) : (
            <ul className="space-y-4">
              {sent.map((r) => (
                <li
                  key={r.id}
                  className="space-y-3 rounded-3xl border border-line bg-surface p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={`/p/${r.project.id}`}
                      className="font-semibold hover:text-accent"
                    >
                      {r.project.title}
                    </Link>
                    <CollabStatusBadge status={r.status} />
                  </div>
                  <p className="text-sm text-muted">
                    <Link
                      href={`/u/${r.recipient.username}`}
                      className="hover:text-accent"
                    >
                      {r.recipient.display_name}
                    </Link>{" "}
                    · {date(r.created_at)}
                  </p>
                  <p className="whitespace-pre-line break-words leading-relaxed">
                    {r.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    );
}