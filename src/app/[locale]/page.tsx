import { getTranslations, setRequestLocale } from "next-intl/server";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { Link } from "@/i18n/navigation";
import { logout } from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations("Home");
    const tAuth = await getTranslations("Auth");

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    let displayName: string | null = null;
    let username: string | null = null;
    if (user) {
        const { data: profile } = await supabase
            .from("profiles")
            .select("display_name, username")
            .eq("id", user.id)
            .maybeSingle();
        displayName = profile?.display_name ?? null;
        username = profile?.username ?? null;
    }

    return (
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-6 px-4 text-center">
            <h1 className="text-5xl font-bold tracking-tight">{t("title")}</h1>
            <p className="text-lg text-neutral-600">{t("tagline")}</p>
            
            <Link href="/feed" className="rounded-full bg-neutral-900 px-5 py-2 text-sm font-medium text-white hover:bg-neutral-700">
                {tAuth("nav.explore")}
            </Link>

            {user ? (
                <div className="flex items-center gap-4">
                    <span>{tAuth("nav.hello", { name: displayName ?? "" })}</span>
                    {username && (
                        <Link href={`/u/${username}`} className="text-sm font-medium underline">
                            {tAuth("nav.myProfile")}
                        </Link>
                    )}
                    <form action={logout}>
                        <button type="submit" className="rounded-full border border-neutral-300 px-4 py-1.5 text-sm font-medium hover:border-neutral-900">
                            {tAuth("nav.logout")}
                        </button>
                    </form>
                </div>
            ) : (
                <div className="flex gap-3">
                    <Link href="/login" className="rounded-full border border-neutral-300 px-4 py-1.5 text-sm font-medium hover:border-neutral-900">
                        {tAuth("nav.login")}
                    </Link>
                    <Link href="/signup" className="rounded-full bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-neutral-700">
                        {tAuth("nav.signup")}
                    </Link>
                </div>
            )}

            <LanguageSwitcher />
        </main>
    );
}