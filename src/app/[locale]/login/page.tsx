import { getTranslations, setRequestLocale } from "next-intl/server";
import LoginForm from "./LoginForm";

export default async function LoginPage({
    params,
    searchParams,
}: {
    params: Promise<{ locale: string }>;
    searchParams: Promise<{ error?: string }>;
}) {
    const { locale } = await params;
    const { error } = await searchParams;
    setRequestLocale(locale);
    const t = await getTranslations("Auth");

    return (
        <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-10">
            {error === "confirm" && (
                <p role="alert" className="mb-4 rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
                    {t("login.confirmError")}
                </p>
            )}
            <LoginForm />
        </main>
    );
}