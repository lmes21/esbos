import { getTranslations, setRequestLocale } from "next-intl/server";
import { pillPrimary } from "@/components/ui";
import { Link } from "@/i18n/navigation";

export default async function HomePage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations("Home");
    const tAuth = await getTranslations("Auth");

    return (
        <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center gap-6 px-4 text-center">
            <h1 className="font-display text-6xl uppercase tracking-tight">{t("title")}</h1>
            <p className="text-lg text-muted">{t("tagline")}</p>
            <Link href="/feed" className={pillPrimary}>
                {tAuth("nav.explore")}
            </Link>
        </main>
    );
}