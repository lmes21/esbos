import { useTranslations } from "next-intl";
import { inputClass, pillPrimary } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { DISCIPLINES } from "@/lib/disciplines";
import type { FeedFilters as Filters } from "@/lib/validation/feed";

export default function FeedFilters({ filters }: { filters: Filters }) {
    const t = useTranslations("Feed");
    const tProj = useTranslations("Projects");
    const tDisc = useTranslations("Disciplines");

    return (
        <form
            method="get"
            className="grid items-end gap-4 rounded-3xl border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4"
        >
            <div className="space-y-1">
                <label htmlFor="discipline" className="text-sm font-medium">{t("discipline")}</label>
                <select id="discipline" name="discipline" defaultValue={filters.discipline ?? ""} className={inputClass}>
                    <option value="">{t("allDisciplines")}</option>
                    {DISCIPLINES.map((d) => (
                        <option key={d} value={d}>{tDisc(d)}</option>
                    ))}
                </select>
            </div>

            <div className="space-y-1">
                <label htmlFor="status" className="text-sm font-medium">{t("status")}</label>
                <select id="status" name="status" defaultValue={filters.status ?? ""} className={inputClass}>
                    <option value="">{t("allStatuses")}</option>
                    <option value="in_progress">{tProj("statusInProgress")}</option>
                    <option value="finished">{tProj("statusFinished")}</option>
                </select>
            </div>

            <div className="space-y-1">
                <label htmlFor="tag" className="text-sm font-medium">{t("tag")}</label>
                <input id="tag" name="tag" maxLength={30} defaultValue={filters.tag ?? ""}
                    placeholder={t("tagPlaceholder")} className={inputClass} />
            </div>

            <label className="flex items-center gap-2 pb-2 text-sm">
                <input
                    type="checkbox"
                    name="collab"
                    value="1"
                    defaultChecked={filters.collab === "1"}
                    className="h-4 w-4 accent-[var(--brand)]"
                />
                <span>{t("collabOnly")}</span>
            </label>

            <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-4">
                <button type="submit" className={pillPrimary}>
                    {t("apply")}
                </button>
                <Link href="/feed" className="text-sm font-medium text-accent underline">{t("clear")}</Link>
            </div>
        </form>
    );
}