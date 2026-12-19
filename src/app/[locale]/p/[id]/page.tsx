import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import Avatar from "@/components/Avatar";
import CollabRequestForm from "@/components/CollabRequestForm";
import LikeButton from "@/components/LikeButton";
import ProjectGallery from "@/components/ProjectGallery";
import ReportButton from "@/components/ReportButton";
import SaveButton from "@/components/SaveButton";
import ScriptTitle from "@/components/ScriptTitle";
import { pillGhost } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { avatarUrl } from "@/lib/avatar";
import { projectImageUrl } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";
import Comments from "./Comments";
import DeleteProjectButton from "./DeleteProjectButton";
import { SITE_NAME } from "@/lib/site";
import ShareButton from "@/components/ShareButton";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ProjectDetail = {
    id: string;
    author_id: string;
    title: string;
    description: string;
    status: "in_progress" | "finished";
    discipline: string;
    tags: string[];
    seeking_collaborators: boolean;
    created_at: string;
    author: { username: string; display_name: string; avatar_path: string | null };
    project_images: { path: string; position: number; alt_text: string | null }[];
};

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
    const { id } = await params;
    if (!UUID_RE.test(id)) return {};

    const supabase = await createClient();
    const { data } = await supabase
        .from("projects")
        .select("title, description, project_images(path, position)")
        .eq("id", id)
        .maybeSingle();
    if (!data) return {};

    const project = data as unknown as {
        title: string;
        description: string;
        project_images: { path: string; position: number }[];
    };
    const first = [...project.project_images].sort((a, b) => a.position - b.position)[0];
    const flat = project.description.replace(/\s+/g, " ").trim();
    const description = flat.length > 160 ? `${flat.slice(0, 157)}…` : flat;

    return {
      title: `${project.title} · Esbós`,
      description,
      openGraph: {
        siteName: SITE_NAME,
        title: project.title,
        description,
        type: "article",
        images: first ? [projectImageUrl(first.path)] : undefined,
      },
    };
}

export default async function ProjectPage({
    params,
}: {
    params: Promise<{ locale: string; id: string }>;
}) {
    const { locale, id } = await params;
    setRequestLocale(locale);
    if (!UUID_RE.test(id)) notFound();

    const t = await getTranslations("Projects");
    const tDisc = await getTranslations("Disciplines");
    const format = await getFormatter();

    const supabase = await createClient();
    const { data } = await supabase
        .from("projects")
        .select(
            "id, author_id, title, description, status, discipline, tags, seeking_collaborators, created_at, author:profiles(username, display_name, avatar_path), project_images(path, position, alt_text)",
        )
        .eq("id", id)
        .maybeSingle();
    const project = data as unknown as ProjectDetail | null;
    if (!project) notFound();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    const isOwner = user?.id === project.author_id;

    const images = [...project.project_images].sort((a, b) => a.position - b.position);
    const galleryImages = images.map((img) => ({
        url: projectImageUrl(img.path),
        alt: img.alt_text || project.title,
    }));

    const likeCount =
        (await supabase.from("likes").select("*", { count: "exact", head: true }).eq("project_id", project.id))
            .count ?? 0;
    const liked = user
        ? !!(
            await supabase
                .from("likes")
                .select("project_id")
                .eq("project_id", project.id)
                .eq("user_id", user.id)
                .maybeSingle()
        ).data
        : false;
    const saved = user
        ? !!(
            await supabase
                .from("saves")
                .select("project_id")
                .eq("project_id", project.id)
                .eq("user_id", user.id)
                .maybeSingle()
        ).data
        : false;
    const myRequest =
        user && !isOwner
            ? (
                await supabase
                    .from("collab_requests")
                    .select("status")
                    .eq("project_id", project.id)
                    .eq("sender_id", user.id)
                    .maybeSingle()
            ).data
            : null;

    return (
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
            <Link
                href={`/u/${project.author.username}`}
                className="mb-6 inline-block py-2 text-sm font-semibold text-accent hover:underline"
            >
                <span aria-hidden="true">← </span>
                {t("backToBook", { name: project.author.display_name })}
            </Link>

            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
                <ProjectGallery images={galleryImages} />

                <aside className="space-y-6">
                    <header className="space-y-4">
                        {project.seeking_collaborators && (
                            <span className="inline-block rounded-full bg-tag px-3 py-1.5 text-xs font-medium text-tag-fg">
                                {t("collab")}
                            </span>
                        )}
                        <h1 className="font-display text-4xl uppercase leading-none tracking-tight sm:text-5xl">
                            <ScriptTitle text={project.title} />
                        </h1>

                        <Link
                            href={`/u/${project.author.username}`}
                            className="flex w-fit items-center gap-3 hover:text-accent"
                        >
                            <Avatar url={avatarUrl(project.author.avatar_path)} name={project.author.display_name} size={44} />
                            <span>
                                <span className="block font-semibold leading-tight">{project.author.display_name}</span>
                                <span className="block text-xs text-muted">
                                    {t("publishedOn", {
                                        date: format.dateTime(new Date(project.created_at), { dateStyle: "long" }),
                                    })}
                                </span>
                            </span>
                        </Link>
                    </header>

                    <p className="whitespace-pre-line break-words leading-relaxed text-muted">{project.description}</p>

                    <ul className="flex flex-wrap gap-2 text-xs font-medium">
                        <li className="inline-flex min-h-8 items-center rounded-full bg-tag px-3 text-tag-fg">
                            {tDisc(project.discipline)}
                        </li>
                        <li className="inline-flex min-h-8 items-center rounded-full border border-line px-3 text-muted">
                            {project.status === "finished" ? t("statusFinished") : t("statusInProgress")}
                        </li>
                        {project.tags.map((tag) => (
                            <li key={tag}>
                                <Link
                                    href={{ pathname: "/feed", query: { tag } }}
                                    className="inline-flex min-h-8 items-center rounded-full bg-tag px-3 text-tag-fg hover:opacity-80"
                                >
                                    #{tag}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <div className="flex flex-wrap items-center gap-3">
                        {project.seeking_collaborators && !isOwner && (
                            <CollabRequestForm
                                projectId={project.id}
                                loggedIn={!!user}
                                initialStatus={
                                    (myRequest?.status as "pending" | "accepted" | "declined" | undefined) ?? null
                                }
                            />
                        )}
                        <LikeButton
                            projectId={project.id}
                            initialCount={likeCount}
                            initialLiked={liked}
                            loggedIn={!!user}
                        />
                        <SaveButton projectId={project.id} initialSaved={saved} loggedIn={!!user} />
                        <ShareButton title={project.title} />
                    </div>

                    {isOwner && (
                        <div className="flex flex-wrap items-center gap-4">
                            <Link href={`/p/${project.id}/edit`} className={pillGhost}>
                                {t("edit")}
                            </Link>
                            <DeleteProjectButton projectId={project.id} />
                        </div>
                    )}

                    {user && !isOwner && <ReportButton targetType="project" targetId={project.id} />}

                    <div className="border-t border-line pt-6">
                        <Comments projectId={project.id} projectAuthorId={project.author_id} userId={user?.id ?? null} />
                    </div>
                </aside>
            </div>
        </main>
    );
}