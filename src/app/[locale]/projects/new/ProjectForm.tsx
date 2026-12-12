"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { buttonClass, inputClass } from "@/components/ui";
import { useRouter } from "@/i18n/navigation";
import { DISCIPLINES } from "@/lib/disciplines";
import { resizeToWebp } from "@/lib/image";
import { createProject } from "@/lib/projects/actions";
import { parseTagInput } from "@/lib/tags";
import { createClient } from "@/lib/supabase/client";

const MAX_IMAGES = 6;
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

type Item = { key: string; file: File; preview: string; alt: string };

export default function ProjectForm({
    userId,
    username,
}: {
    userId: string;
    username: string;
}) {
    const t = useTranslations("Projects");
    const tDisc = useTranslations("Disciplines");
    const router = useRouter();
    const [items, setItems] = useState<Item[]>([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function onPick(e: React.ChangeEvent<HTMLInputElement>) {
        const files = Array.from(e.target.files ?? []);
        e.target.value = "";
        setError(null);

        const next: Item[] = [];
        for (const file of files) {
            if (!TYPES.includes(file.type)) return setError(t("errors.fileType"));
            if (file.size > MAX_BYTES) return setError(t("errors.fileSize"));
            next.push({
                key: crypto.randomUUID(),
                file,
                preview: URL.createObjectURL(file),
                alt: "",
            });
        }
        if (items.length + next.length > MAX_IMAGES) {
            next.forEach((i) => URL.revokeObjectURL(i.preview));
            return setError(t("errors.tooMany"));
        }
        setItems((prev) => [...prev, ...next]);
    }

    function removeItem(key: string) {
        setItems((prev) => {
            const gone = prev.find((i) => i.key === key);
            if (gone) URL.revokeObjectURL(gone.preview);
            return prev.filter((i) => i.key !== key);
        });
    }

    function setAlt(key: string, alt: string) {
        setItems((prev) => prev.map((i) => (i.key === key ? { ...i, alt } : i)));
    }

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (busy) return;
        if (items.length === 0) return setError(t("errors.noImages"));

        const form = new FormData(e.currentTarget);
        setBusy(true);
        setError(null);

        const supabase = createClient();
        const projectId = crypto.randomUUID();
        const uploaded: string[] = [];

        try {
            const images: { path: string; alt: string }[] = [];
            for (const [i, item] of items.entries()) {
                const blob = await resizeToWebp(item.file, 1600);
                const path = `${userId}/${projectId}/${i}-${Date.now()}.webp`;
                const { error: uploadError } = await supabase.storage
                    .from("project-images")
                    .upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
                if (uploadError) throw uploadError;
                uploaded.push(path);
                images.push({ path, alt: item.alt.trim() });
            }

            const result = await createProject({
                id: projectId,
                title: String(form.get("title") ?? "").trim(),
                description: String(form.get("description") ?? "").replace(/\r\n/g, "\n").trim(),
                discipline: String(form.get("discipline") ?? ""),
                tags: parseTagInput(String(form.get("tags") ?? "")),
                status: String(form.get("status") ?? ""),
                seekingCollaborators: form.get("seeking") === "on",
                images,
            });
            if (result.status === "error") throw new Error(result.error);

            items.forEach((i) => URL.revokeObjectURL(i.preview));
            router.push(`/u/${username}`);
        } catch (err) {
            console.error("Publicar proyecto falló:", err);
            if (uploaded.length > 0) {
                await supabase.storage.from("project-images").remove(uploaded);
            }
            const key =
                err instanceof Error && (err.message === "invalid" || err.message === "rateLimit")
                    ? err.message
                    : "generic";
            const detail = err instanceof Error ? err.message : String(err);
            setError(key === "generic" ? `${t("errors.generic")} (${detail})` : t(`errors.${key}`));
            setBusy(false);
        }
    }

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            {error && (
                <p role="alert" className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
                    {error}
                </p>
            )}

            <div className="space-y-1">
                <label htmlFor="title" className="text-sm font-medium">{t("title")}</label>
                <input id="title" name="title" required minLength={3} maxLength={100} className={inputClass} />
            </div>

            <div className="space-y-1">
                <label htmlFor="description" className="text-sm font-medium">{t("description")}</label>
                <textarea id="description" name="description" required rows={6} maxLength={5000} className={inputClass} />
                <p className="text-xs text-muted">{t("descriptionHint")}</p>
            </div>

            <div className="space-y-1">
                <label htmlFor="discipline" className="text-sm font-medium">{t("discipline")}</label>
                <select id="discipline" name="discipline" required defaultValue="" className={inputClass}>
                    <option value="" disabled>{t("disciplinePick")}</option>
                    {DISCIPLINES.map((d) => (
                        <option key={d} value={d}>{tDisc(d)}</option>
                    ))}
                </select>
            </div>

            <div className="space-y-1">
                <label htmlFor="tags" className="text-sm font-medium">{t("tags")}</label>
                <input id="tags" name="tags" className={inputClass} />
                <p className="text-xs text-muted">{t("tagsHint")}</p>
            </div>

            <div className="space-y-1">
                <label htmlFor="status" className="text-sm font-medium">{t("status")}</label>
                <select id="status" name="status" defaultValue="in_progress" className={inputClass}>
                    <option value="in_progress">{t("statusInProgress")}</option>
                    <option value="finished">{t("statusFinished")}</option>
                </select>
            </div>

            <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="seeking" />
                <span>{t("seeking")}</span>
            </label>

            <fieldset className="space-y-3">
                <legend className="text-sm font-medium">{t("images")}</legend>
                <p className="text-xs text-muted">{t("imagesHint")}</p>

                <ul className="space-y-3">
                    {items.map((item) => (
                        <li key={item.key} className="flex gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={item.preview} alt="" className="h-24 w-24 rounded-lg object-cover" />
                            <div className="flex-1 space-y-2">
                                <input
                                    value={item.alt}
                                    onChange={(e) => setAlt(item.key, e.target.value)}
                                    maxLength={200}
                                    placeholder={t("altText")}
                                    aria-label={t("altText")}
                                    className={inputClass}
                                />
                                <button type="button" onClick={() => removeItem(item.key)}
                                    className="text-sm font-medium text-red-700 underline dark:text-red-300">
                                    {t("remove")}
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>

                {items.length < MAX_IMAGES && (
                    <label className="inline-block cursor-pointer rounded-full border-2 border-accent px-4 py-1.5 text-sm font-semibold text-accent hover:bg-tag">
                        {t("addImages")}
                        <input type="file" multiple accept="image/jpeg,image/png,image/webp"
                            onChange={onPick} className="hidden" />
                    </label>
                )}
            </fieldset>

            <button type="submit" disabled={busy} className={buttonClass}>
                {busy ? t("publishing") : t("publish")}
            </button>
        </form>
    );
}