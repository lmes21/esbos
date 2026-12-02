import { useTranslations } from "next-intl";
import { projectImageUrl } from "@/lib/projects";

export type ProjectCardData = {
    id: string;
    title: string;
    status: "in_progress" | "finished";
    discipline: string;
    seeking_collaborators: boolean;
    project_images: { path: string; position: number; alt_text: string | null }[];
};

export default function ProjectCard({ project }: { project: ProjectCardData }) {
    const t = useTranslations("Projects");
    const tDisc = useTranslations("Disciplines");

    const cover = [...project.project_images].sort((a, b) => a.position - b.position)[0];

    return (
        <article className="overflow-hidden rounded-xl border border-neutral-200">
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
            <div className="space-y-2 p-3">
                <h3 className="font-semibold">{project.title}</h3>
                <div className="flex flex-wrap gap-1.5 text-xs">
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5">{tDisc(project.discipline)}</span>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5">
                        {project.status === "finished" ? t("statusFinished") : t("statusInProgress")}
                    </span>
                    {project.seeking_collaborators && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">{t("collab")}</span>
                    )}
                </div>
            </div>
        </article>
    );
}