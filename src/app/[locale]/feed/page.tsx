import { getTranslations, setRequestLocale } from "next-intl/server";
import EmptyState from "@/components/EmptyState";
import FeedFilters from "@/components/FeedFilters";
import ProjectCard, { type ProjectCardData } from "@/components/ProjectCard";
import ScriptTitle from "@/components/ScriptTitle";
import { pillGhost, pillPrimary } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { getSavedIds } from "@/lib/saves/queries";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/user";
import { buildFeedQuery, feedFiltersSchema } from "@/lib/validation/feed";

const PAGE_SIZE = 12;
const NO_ONE = "00000000-0000-0000-0000-000000000000";

type SearchParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v[0] : v;

export default async function FeedPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Feed");
  const tStates = await getTranslations("States");
  const sp = await searchParams;

  const user = await getUser();

  const parsed = feedFiltersSchema.parse({
    discipline: first(sp.discipline),
    status: first(sp.status),
    tag: first(sp.tag)?.trim().toLowerCase(),
    collab: first(sp.collab),
    scope: first(sp.scope),
    page: first(sp.page),
  });
  // "Siguiendo" solo existe con sesión iniciada
  const filters = { ...parsed, scope: user ? parsed.scope : undefined };
  const following = filters.scope === "following";

  const from = (filters.page - 1) * PAGE_SIZE;
  const supabase = await createClient();

  let followingIds: string[] | null = null;
  if (following && user) {
    const { data: rows } = await supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", user.id);
    followingIds = (rows ?? []).map((r) => r.following_id as string);
  }

  let query = supabase
    .from("projects")
    .select(
      "id, title, status, discipline, tags, seeking_collaborators, author:profiles(username, display_name, avatar_path), project_images(path, position, alt_text), likes(count)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (followingIds)
    query = query.in(
      "author_id",
      followingIds.length > 0 ? followingIds : [NO_ONE],
    );
  if (filters.discipline) query = query.eq("discipline", filters.discipline);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.collab) query = query.eq("seeking_collaborators", true);
  if (filters.tag) query = query.contains("tags", [filters.tag]);

  const { data, count, error } = await query;
  const projects = error ? [] : ((data ?? []) as unknown as ProjectCardData[]);
  const total = error ? 0 : (count ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(
    filters.discipline || filters.status || filters.tag || filters.collab,
  );
  const savedIds = await getSavedIds(
    supabase,
    user?.id,
    projects.map((p) => p.id),
  );

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-8">
      <h1 className="font-display text-5xl uppercase tracking-tight sm:text-6xl">
        <ScriptTitle text={t("title")} />
      </h1>

      <FeedFilters filters={filters} loggedIn={!!user} />

      <p className="text-sm text-muted" aria-live="polite">
        {t("results", { count: total })}
      </p>

      {projects.length > 0 ? (
        <div className="grid items-start gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:[&>*:nth-child(4n+2)]:mt-10 lg:[&>*:nth-child(4n+4)]:mt-20">
          {projects.map((p, i) => (
            <ProjectCard
              key={p.id}
              project={p}
              priority={i < 4}
              loggedIn={!!user}
              saved={savedIds.has(p.id)}
            />
          ))}
        </div>
      ) : following && !hasFilters ? (
        <EmptyState
          variant="easel"
          title={tStates("followingEmptyTitle")}
          text={tStates("followingEmptyText")}
          action={
            <Link href="/feed" className={pillPrimary}>
              {tStates("savedCta")}
            </Link>
          }
        />
      ) : hasFilters ? (
        <EmptyState
          variant="search"
          title={tStates("feedFilteredTitle")}
          text={tStates("feedFilteredText")}
          action={
            <Link
              href={{
                pathname: "/feed",
                query: following ? { scope: "following" } : {},
              }}
              className={pillGhost}
            >
              {tStates("feedClear")}
            </Link>
          }
        />
      ) : (
        <EmptyState
          variant="easel"
          title={tStates("feedEmptyTitle")}
          text={tStates("feedEmptyText")}
          action={
            <Link href="/projects/new" className={pillPrimary}>
              {tStates("feedEmptyCta")}
            </Link>
          }
        />
      )}

      {totalPages > 1 && (
        <nav
          className="flex items-center justify-between text-sm"
          aria-label={t("pagination")}
        >
          {filters.page > 1 ? (
            <Link
              href={{
                pathname: "/feed",
                query: buildFeedQuery(filters, filters.page - 1),
              }}
              className="font-medium text-accent underline"
            >
              {t("prev")}
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            {t("page", { page: filters.page, total: totalPages })}
          </span>
          {filters.page < totalPages ? (
            <Link
              href={{
                pathname: "/feed",
                query: buildFeedQuery(filters, filters.page + 1),
              }}
              className="font-medium text-accent underline"
            >
              {t("next")}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </main>
  );
}