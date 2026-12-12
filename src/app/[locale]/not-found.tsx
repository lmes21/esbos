import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pillGhost, pillPrimary } from "@/components/ui";

export default async function NotFound() {
    const t = await getTranslations("NotFound");

    return (
        <main className="mx-auto flex min-h-[75vh] max-w-md flex-col items-center justify-center gap-4 px-4 py-10 text-center">
            <p className="font-display text-8xl leading-none text-num" aria-hidden="true">
                404
            </p>
            <h1 className="font-display text-4xl uppercase tracking-tight">{t("title")}</h1>
            <p className="text-muted">{t("text")}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
                <Link href="/" className={pillPrimary}>
                    {t("home")}
                </Link>
                <Link href="/feed" className={pillGhost}>
                    {t("feed")}
                </Link>
            </div>
        </main>
    );
}