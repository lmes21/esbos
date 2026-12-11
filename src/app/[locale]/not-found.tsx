import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
    const t = await getTranslations("NotFound");

    return (
        <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-4 py-10 text-center">
            <p className="text-5xl font-bold text-neutral-500" aria-hidden="true">
                404
            </p>
            <h1 className="text-2xl font-bold">{t("title")}</h1>
            <p className="text-neutral-600">{t("text")}</p>
            <div className="flex gap-4 text-sm font-medium">
                <Link href="/" className="underline">{t("home")}</Link>
                <Link href="/feed" className="underline">{t("feed")}</Link>
            </div>
        </main>
    );
}