"use client";

import { useTranslations } from "next-intl";
import { deleteProject } from "@/lib/projects/actions";

export default function DeleteProjectButton({ projectId }: { projectId: string }) {
    const t = useTranslations("Projects");

    return (
        <form
            action={deleteProject}
            onSubmit={(e) => {
                if (!window.confirm(t("confirmDelete"))) e.preventDefault();
            }}
        >
            <input type="hidden" name="projectId" value={projectId} />
            <button type="submit" className="text-sm font-medium text-red-700 underline dark:text-red-300">
                {t("delete")}
            </button>
        </form>
    );
}