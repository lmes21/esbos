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
        <article className="overflow-hidden rounded-xl border border-neutral-200">
            <Link href={`/p/${project.id}`} tabIndex={-1} aria-hidden="true" className="block">
                {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={projectImageUrl(cover.path)}
                        alt={cover.alt_text || project.title}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover"
                    />
                ) : (
                    <div className="aspect-[4/3] w-full bg-neutral-100" />
                )}
            </Link>

            <div className="space-y-2 p-3">
                <h3 className="font-semibold">
                    <Link href={`/p/${project.id}`} className="hover:underline">{project.title}</Link>
                </h3>

                {project.author && (
                    <Link
                        href={`/u/${project.author.username}`}
                        className="flex items-center gap-2 text-sm text-neutral-600 hover:underline"
                    >
                        <Avatar url={avatarUrl(project.author.avatar_path)} name={project.author.display_name} size={24} />
                        <span>{project.author.display_name}</span>
                    </Link>
                )}

                <div className="flex flex-wrap gap-1.5 text-xs">
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5">{tDisc(project.discipline)}</span>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5">
                        {project.status === "finished" ? t("statusFinished") : t("statusInProgress")}
                    </span>
                    {project.seeking_collaborators && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">{t("collab")}</span>
                    )}
                </div>

                {tags.length > 0 && (
                    <ul className="flex flex-wrap gap-x-2 gap-y-1 text-xs">
                        {tags.map((tag) => (
                            <li key={tag}>
                                <Link href={{ pathname: "/feed", query: { tag } }} className="text-neutral-600 hover:underline">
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