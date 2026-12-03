import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CONTACT_EMAIL } from "@/lib/site";

export default async function SiteFooter() {
    const t = await getTranslations("Footer");

    return (
        <footer className="border-t border-neutral-200 px-4 py-6 text-center text-sm text-neutral-500">
            <nav aria-label={t("label")} className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
                <Link href="/privacy" className="hover:underline">{t("privacy")}</Link>
                <Link href="/rules" className="hover:underline">{t("rules")}</Link>
                <a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline">{t("contact")}</a>
            </nav>
        </footer>
    );
}