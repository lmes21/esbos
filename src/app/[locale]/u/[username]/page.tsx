import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Avatar from "@/components/Avatar";
import BookViewer, { type BookProject } from "@/components/BookViewer";
import EmptyState from "@/components/EmptyState";
import ProfileStats from "@/components/ProfileStats";
import ProjectCard, { type ProjectCardData } from "@/components/ProjectCard";
import { pillGhost, pillPrimary } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { avatarUrl } from "@/lib/avatar";
import { projectImageUrl } from "@/lib/projects";
import { getSavedIds } from "@/lib/saves/queries";
import { SITE_NAME } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/user";

type ProfileProject = ProjectCardData & {
  description: string;
  created_at: string;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; username: string }>;
}): Promise<Metadata> {
  const { locale, username } = await params;
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, display_name, bio, avatar_path")
    .eq("username", username.toLowerCase())
    .maybeSingle();
  if (!profile) return {};

  const { data: last } = await supabase
    .from("projects")
    .select("project_images(path, position)")
    .eq("author_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const images = ((
    last as unknown as {
      project_images: { path: string; position: number }[];
    } | null
  )?.project_images ?? []) as { path: string; position: number }[];
  const firstImage = [...images].sort((a, b) => a.position - b.position)[0];

  const tMeta = await getTranslations({ locale, namespace: "Metadata" });
  const bio = profile.bio?.replace(/\s+/g, " ").trim();
  const description = bio
    ? bio.length > 160
      ? `${bio.slice(0, 157)}…`
      : bio
    : tMeta("description");
  const title = `${profile.display_name} (@${username.toLowerCase()}) · ${SITE_NAME}`;
  const image = firstImage
    ? projectImageUrl(firstImage.path)
    : avatarUrl(profile.avatar_path);

  return {
    title,
    description,
    openGraph: {
      siteName: SITE_NAME,
      type: "profile",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ locale: string; username: string }>;
}) {
  const { locale, username } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Profile");
  const tDisc = await getTranslations("Disciplines");
  const tProj = await getTranslations("Projects");
  const tStates = await getTranslations("States");

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, discipline, avatar_path")
    .eq("username", username.toLowerCase())
    .maybeSingle();
  if (!profile) notFound();

  const [user, { data }, followersRes, followingRes] = await Promise.all([
    getUser(),
    supabase
      .from("projects")
      .select(
        "id, title, description, status, discipline, tags, seeking_collaborators, created_at, project_images(path, position, alt_text), likes(count)",
      )
      .eq("author_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("following_id", profile.id),
    supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("follower_id", profile.id),
  ]);
  const isOwn = user?.id === profile.id;
  const projects = (data ?? []) as unknown as ProfileProject[];
  const totalLikes = projects.reduce(
    (sum, p) => sum + (p.likes?.[0]?.count ?? 0),
    0,
  );
  const seeksCollab = projects.some((p) => p.seeking_collaborators);

  const [savedIds, followRes] = await Promise.all([
    getSavedIds(
      supabase,
      user?.id,
      projects.map((p) => p.id),
    ),
    user && !isOwn
      ? supabase
          .from("follows")
          .select("follower_id")
          .eq("follower_id", user.id)
          .eq("following_id", profile.id)
          .maybeSingle()
      : null,
  ]);
  const isFollowing = !!followRes?.data;

  const bookProjects: BookProject[] = projects.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    discipline: tDisc(p.discipline),
    status:
      p.status === "finished"
        ? tProj("statusFinished")
        : tProj("statusInProgress"),
    collab: p.seeking_collaborators,
    year: new Date(p.created_at).getFullYear(),
    likes: p.likes?.[0]?.count ?? 0,
    tags: p.tags ?? [],
    images: [...p.project_images]
      .sort((a, b) => a.position - b.position)
      .map((i) => ({
        url: projectImageUrl(i.path),
        alt: i.alt_text || p.title,
      })),
  }));

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <section className="flex flex-wrap items-center gap-x-8 gap-y-6">
        <Avatar
          url={avatarUrl(profile.avatar_path)}
          name={profile.display_name}
          size={112}
        />

        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-sm font-medium text-muted">
            @{profile.username}
            {profile.discipline && ` · ${tDisc(profile.discipline)}`}
          </p>
          <h1 className="font-script text-6xl leading-none text-accent sm:text-7xl">
            {profile.display_name}
          </h1>
          <div className="flex flex-wrap gap-2 pt-1 text-xs font-medium">
            {profile.discipline && (
              <span className="rounded-full bg-tag px-3 py-1.5 text-tag-fg">
                {tDisc(profile.discipline)}
              </span>
            )}
            {seeksCollab && (
              <span className="rounded-full bg-tag px-3 py-1.5 text-tag-fg">
                {tProj("collab")}
              </span>
            )}
          </div>
          {profile.bio && (
            <p className="max-w-xl whitespace-pre-line pt-1 text-sm leading-relaxed text-muted">
              {profile.bio}
            </p>
          )}
        </div>

        <ProfileStats
          profileId={profile.id}
          projects={projects.length}
          followers={followersRes.count ?? 0}
          following={followingRes.count ?? 0}
          likes={totalLikes}
          isOwn={isOwn}
          loggedIn={!!user}
          initiallyFollowing={isFollowing}
        />
      </section>

      {isOwn && (
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/profile/edit" className={pillGhost}>
            {t("edit")}
          </Link>
        </div>
      )}

      <section className="mt-10">
        {projects.length > 0 ? (
          <BookViewer
            projects={bookProjects}
            ownerName={profile.display_name}
            grid={
              <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                {projects.map((p) => (
                  <ProjectCard
                    key={p.id}
                    project={p}
                    loggedIn={!!user}
                    saved={savedIds.has(p.id)}
                  />
                ))}
              </div>
            }
          />
        ) : (
          <EmptyState
            variant="easel"
            title={
              isOwn ? tStates("profileOwnTitle") : tStates("profileOtherTitle")
            }
            text={
              isOwn ? tStates("profileOwnText") : tStates("profileOtherText")
            }
            action={
              isOwn ? (
                <Link href="/projects/new" className={pillPrimary}>
                  {tStates("profileOwnCta")}
                </Link>
              ) : undefined
            }
          />
        )}
      </section>
    </main>
  );
}