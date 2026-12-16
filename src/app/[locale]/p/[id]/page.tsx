import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import Avatar from "@/components/Avatar";
import { Link } from "@/i18n/navigation";
import { avatarUrl } from "@/lib/avatar";
import { projectImageUrl } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";
import Comments from "./Comments";
import DeleteProjectButton from "./DeleteProjectButton";
import ReportButton from "@/components/ReportButton";
import type { Metadata } from "next";
import { pillGhost } from "@/components/ui";
import LikeButton from "@/components/LikeButton";
import CollabRequestForm from "@/components/CollabRequestForm";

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

    const images = [...project.project_images].sort(
        (a: { position: number }, b: { position: number }) => a.position - b.position,
    );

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
    
    const myRequest =
        user && user.id !== project.author_id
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
        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
            <Link
                href={`/u/${project.author.username}`}
                className="mb-6 inline-block py-2 text-sm font-medium text-muted hover:text-accent"
            >
                <span aria-hidden="true">← </span>
                {t("backToBook", { name: project.author.display_name })}
            </Link>

            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
                <div className="space-y-4">
                    {images.map((img: { path: string; alt_text: string | null }, i: number) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            key={img.path}
                            src={projectImageUrl(img.path)}
                            alt={img.alt_text || project.title}
                            loading={i === 0 ? "eager" : "lazy"}
                            className="w-full rounded-3xl"
                        />
                    ))}
                </div>

                <aside className="space-y-6">
                    <header className="space-y-4">
                        <h1 className="font-display text-4xl uppercase leading-none tracking-tight sm:text-5xl">
                            {project.title}
                        </h1>

                        <Link
                            href={`/u/${project.author.username}`}
                            className="flex w-fit items-center gap-3 hover:text-accent"
                        >
                            <Avatar url={avatarUrl(project.author.avatar_path)} name={project.author.display_name} size={40} />
                            <span className="font-semibold">{project.author.display_name}</span>
                        </Link>

                        <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                            <span className="rounded-full bg-tag px-2.5 py-1 text-tag-fg">{tDisc(project.discipline)}</span>
                            <span className="rounded-full border border-line px-2.5 py-1 text-muted">
                                {project.status === "finished" ? t("statusFinished") : t("statusInProgress")}
                            </span>
                            {project.seeking_collaborators && (
                                <span className="rounded-full bg-brand px-2.5 py-1 text-brand-fg">{t("collab")}</span>
                            )}
                        </div>

                        <p className="text-sm text-muted">
                            {t("publishedOn", {
                                date: format.dateTime(new Date(project.created_at), { dateStyle: "long" }),
                            })}
                        </p>
                    </header>

                    <LikeButton
                        projectId={project.id}
                        initialCount={likeCount}
                        initialLiked={liked}
                        loggedIn={!!user}
                    />

                    <p className="whitespace-pre-line break-words leading-relaxed">{project.description}</p>

                    {project.tags.length > 0 && (
                        <ul className="-mx-1 flex flex-wrap gap-x-2 text-sm">
                            {project.tags.map((tag: string) => (
                                <li key={tag}>
                                    <Link
                                        href={{ pathname: "/feed", query: { tag } }}
                                        className="inline-block px-1 py-2 text-muted hover:text-accent"
                                    >
                                        #{tag}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}

                    {project.seeking_collaborators && (
                        <div className="rounded-2xl bg-tag p-4 text-tag-fg">
                            <h2 className="font-semibold">{t("detailCollabTitle")}</h2>
                            <p className="mt-1 text-sm">{t("detailCollabText")}</p>
                            {user?.id !== project.author_id && (
                                <div className="mt-4">
                                    <CollabRequestForm
                                        projectId={project.id}
                                        loggedIn={!!user}
                                        initialStatus={
                                            (myRequest?.status as "pending" | "accepted" | "declined" | undefined) ?? null
                                        }
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    {user?.id === project.author_id && (
                        <div className="flex flex-wrap items-center gap-4">
                            <Link href={`/p/${project.id}/edit`} className={pillGhost}>
                                {t("edit")}
                            </Link>
                            <DeleteProjectButton projectId={project.id} />
                        </div>
                    )}

                    {user && user.id !== project.author_id && (
                        <ReportButton targetType="project" targetId={project.id} />
                    )}

                    <Comments projectId={project.id} projectAuthorId={project.author_id} userId={user?.id ?? null} />
                </aside>
            </div>
        </main>
    );
}