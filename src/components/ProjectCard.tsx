import { useTranslations } from "next-intl";
import Avatar from "@/components/Avatar";
import { Link } from "@/i18n/navigation";
import { avatarUrl } from "@/lib/avatar";
import { projectImageUrl } from "@/lib/projects";

export type ProjectCardData = {
    id: string;
    title: string;
    status: "in_progress" | "finished";
    discipline: string;
    tags?: string[];
    seeking_collaborators: boolean;
    author?: { username: string; display_name: string; avatar_path: string | null };
    project_images: { path: string; position: number; alt_text: string | null }[];
};

export default function ProjectCard({ project }: { project: ProjectCardData }) {
    const t = useTranslations("Projects");
    const tDisc = useTranslations("Disciplines");

    const cover = [...project.project_images].sort((a, b) => a.position - b.position)[0];
    const tags = project.tags ?? [];

    return (
        <article className="group">
            <Link
                href={`/p/${project.id}`}
                tabIndex={-1}
                aria-hidden="true"
                className="block overflow-hidden rounded-3xl bg-tag"
            >
                {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={projectImageUrl(cover.path)}
                        alt={cover.alt_text || project.title}
                        loading="lazy"
                        className="aspect-[4/5] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                ) : (
                    <div className="aspect-[4/5] w-full" />
                )}
            </Link>

            <div className="space-y-2 pt-3">
                <h3 className="font-semibold">
                    <Link href={`/p/${project.id}`} className="hover:text-accent">{project.title}</Link>
                </h3>

                {project.author && (
                    <Link
                        href={`/u/${project.author.username}`}
                        className="flex items-center gap-2 text-sm text-muted hover:text-accent"
                    >
                        <Avatar url={avatarUrl(project.author.avatar_path)} name={project.author.display_name} size={24} />
                        <span>{project.author.display_name}</span>
                    </Link>
                )}

                <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                    <span className="rounded-full bg-tag px-2.5 py-1 text-tag-fg">{tDisc(project.discipline)}</span>
                    <span className="rounded-full border border-line px-2.5 py-1 text-muted">
                        {project.status === "finished" ? t("statusFinished") : t("statusInProgress")}
                    </span>
                    {project.seeking_collaborators && (
                        <span className="rounded-full bg-brand px-2.5 py-1 text-brand-fg">{t("collab")}</span>
                    )}
                </div>

                {tags.length > 0 && (
                    <ul className="flex flex-wrap gap-x-2 gap-y-1 text-xs">
                        {tags.map((tag) => (
                            <li key={tag}>
                                <Link href={{ pathname: "/feed", query: { tag } }} className="text-muted hover:text-accent">
                                    #{tag}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </article>
    );
}