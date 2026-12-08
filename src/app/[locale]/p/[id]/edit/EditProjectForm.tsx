"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { buttonClass, inputClass } from "@/components/ui";
import { useRouter } from "@/i18n/navigation";
import { DISCIPLINES } from "@/lib/disciplines";
import { updateProject } from "@/lib/projects/actions";
import { parseTagInput } from "@/lib/tags";

export type EditableProject = {
    id: string;
    title: string;
    description: string;
    discipline: string;
    tags: string[];
    status: "in_progress" | "finished";
    seeking_collaborators: boolean;
};

export default function EditProjectForm({ project }: { project: EditableProject }) {
    const t = useTranslations("Projects");
    const tDisc = useTranslations("Disciplines");
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (busy) return;

        const form = new FormData(e.currentTarget);
        setBusy(true);
        setError(null);

        try {
            const result = await updateProject({
                id: project.id,
                title: String(form.get("title") ?? "").trim(),
                description: String(form.get("description") ?? "").replace(/\r\n/g, "\n").trim(),
                discipline: String(form.get("discipline") ?? ""),
                tags: parseTagInput(String(form.get("tags") ?? "")),
                status: String(form.get("status") ?? ""),
                seekingCollaborators: form.get("seeking") === "on",
            });
            if (result.status === "error") {
                setError(t(`errors.${result.error}`));
                setBusy(false);
                return;
            }
            router.push(`/p/${project.id}`);
        } catch {
            setError(t("errors.generic"));
            setBusy(false);
        }
    }

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                </p>
            )}

            <div className="space-y-1">
                <label htmlFor="title" className="text-sm font-medium">{t("title")}</label>
                <input id="title" name="title" required minLength={3} maxLength={100}
                    defaultValue={project.title} className={inputClass} />
            </div>

            <div className="space-y-1">
                <label htmlFor="description" className="text-sm font-medium">{t("description")}</label>
                <textarea id="description" name="description" required rows={6} maxLength={5000}
                    defaultValue={project.description} className={inputClass} />
                <p className="text-xs text-neutral-500">{t("descriptionHint")}</p>
            </div>

            <div className="space-y-1">
                <label htmlFor="discipline" className="text-sm font-medium">{t("discipline")}</label>
                <select id="discipline" name="discipline" required
                    defaultValue={project.discipline} className={inputClass}>
                    {DISCIPLINES.map((d) => (
                        <option key={d} value={d}>{tDisc(d)}</option>
                    ))}
                </select>
            </div>

            <div className="space-y-1">
                <label htmlFor="tags" className="text-sm font-medium">{t("tags")}</label>
                <input id="tags" name="tags" defaultValue={project.tags.join(", ")} className={inputClass} />
                <p className="text-xs text-neutral-500">{t("tagsHint")}</p>
            </div>

            <div className="space-y-1">
                <label htmlFor="status" className="text-sm font-medium">{t("status")}</label>
                <select id="status" name="status" defaultValue={project.status} className={inputClass}>
                    <option value="in_progress">{t("statusInProgress")}</option>
                    <option value="finished">{t("statusFinished")}</option>
                </select>
            </div>

            <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="seeking" defaultChecked={project.seeking_collaborators} />
                <span>{t("seeking")}</span>
            </label>

            <button type="submit" disabled={busy} className={buttonClass}>
                {busy ? t("saving") : t("save")}
            </button>
        </form>
    );
}