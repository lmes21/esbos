import { getTranslations, setRequestLocale } from "next-intl/server";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default async function HomePage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations("Home");

    return (
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-6 px-4 text-center">
            <h1 className="text-5xl font-bold tracking-tight">{t("title")}</h1>
            <p className="text-lg text-neutral-600">{t("tagline")}</p>
            <LanguageSwitcher />
        </main>
    );
}