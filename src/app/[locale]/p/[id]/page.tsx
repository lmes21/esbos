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

    return (
        <main className="mx-auto max-w-3xl space-y-8 px-4 py-10">
            <header className="space-y-3">
                <h1 className="text-3xl font-bold">{project.title}</h1>

                <Link
                    href={`/u/${project.author.username}`}
                    className="flex w-fit items-center gap-2 hover:underline"
                >
                    <Avatar url={avatarUrl(project.author.avatar_path)} name={project.author.display_name} size={32} />
                    <span className="font-medium">{project.author.display_name}</span>
                </Link>

                <div className="flex flex-wrap gap-1.5 text-xs">
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5">{tDisc(project.discipline)}</span>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5">
                        {project.status === "finished" ? t("statusFinished") : t("statusInProgress")}
                    </span>
                    {project.seeking_collaborators && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">{t("collab")}</span>
                    )}
                </div>

                <p className="text-sm text-neutral-500">
                    {t("publishedOn", {
                        date: format.dateTime(new Date(project.created_at), { dateStyle: "long" }),
                    })}
                </p>
            </header>

            <div className="space-y-4">
                {images.map((img: { path: string; alt_text: string | null }, i: number) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        key={img.path}
                        src={projectImageUrl(img.path)}
                        alt={img.alt_text || project.title}
                        loading={i === 0 ? "eager" : "lazy"}
                        className="w-full rounded-xl"
                    />
                ))}
            </div>

            <p className="whitespace-pre-line break-words text-neutral-800">{project.description}</p>

            {project.tags.length > 0 && (
                <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                    {project.tags.map((tag: string) => (
                        <li key={tag}>
                            <Link href={{ pathname: "/feed", query: { tag } }} className="text-neutral-600 hover:underline">
                                #{tag}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}

            {project.seeking_collaborators && (
                <aside className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <h2 className="font-semibold text-amber-900">{t("detailCollabTitle")}</h2>
                    <p className="mt-1 text-sm text-amber-900">{t("detailCollabText")}</p>
                </aside>
            )}
            {user?.id === project.author_id && (
                <div className="flex flex-wrap items-center gap-4">
                    <Link
                        href={`/p/${project.id}/edit`}
                        className="rounded-full border border-neutral-300 px-4 py-1.5 text-sm font-medium hover:border-neutral-900"
                    >
                        {t("edit")}
                    </Link>
                    <DeleteProjectButton projectId={project.id} />
                </div>
            )}
            {user && user.id !== project.author_id && (
                <ReportButton targetType="project" targetId={project.id} />
            )}
        <Comments projectId={project.id} projectAuthorId={project.author_id} userId={user?.id ?? null} />
        </main>
    );
}