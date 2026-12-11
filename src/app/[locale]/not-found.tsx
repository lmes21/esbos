import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
    const t = await getTranslations("NotFound");

    return (
        <main className="mx-auto flex min-h-[75vh] max-w-md flex-col items-center justify-center gap-4 px-4 py-10 text-center">
            <p className="text-5xl font-bold text-muted" aria-hidden="true">
                404
            </p>
            <h1 className="font-display text-4xl uppercase tracking-tight">{t("title")}</h1>
            <p className="text-muted">{t("text")}</p>
            <div className="flex gap-4 text-sm font-medium">
                <Link href="/" className="font-medium text-accent underline">{t("home")}</Link>
                <Link href="/feed" className="font-medium text-accent underline">{t("feed")}</Link>
            </div>
        </main>
    );
}