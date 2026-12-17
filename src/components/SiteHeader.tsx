import { getTranslations } from "next-intl/server";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { pillPrimary } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { logout } from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/server";
import InboxLink from "@/components/InboxLink";

export default async function SiteHeader() {
    const t = await getTranslations("Header");
    const tAuth = await getTranslations("Auth");
    const tProjects = await getTranslations("Projects");

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    let username: string | null = null;
    if (user) {
        const { data: profile } = await supabase
            .from("profiles")
            .select("username")
            .eq("id", user.id)
            .maybeSingle();
        username = profile?.username ?? null;
    }

    return (
        <header className="border-b border-line">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-8">
                <Link href="/" className="font-display text-3xl uppercase tracking-wide text-accent">
                    Esbós
                </Link>
                <nav aria-label={t("label")} className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium">
                    <Link href="/feed" className="hover:text-accent">
                        {tAuth("nav.explore")}
                    </Link>
                    {user ? (
                        <>
                            {username && (
                                <Link href={`/u/${username}`} className="hover:text-accent">
                                    {tAuth("nav.myProfile")}
                                </Link>
                            )}
                            <InboxLink userId={user.id} className="hover:text-accent" />
                            <Link href="/projects/new" className={pillPrimary}>
                                {tProjects("newButton")}
                            </Link>
                            <form action={logout}>
                                <button type="submit" className="hover:text-accent">
                                    {tAuth("nav.logout")}
                                </button>
                            </form>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="hover:text-accent">
                                {tAuth("nav.login")}
                            </Link>
                            <Link href="/signup" className={pillPrimary}>
                                {tAuth("nav.signup")}
                            </Link>
                        </>
                    )}
                    <LanguageSwitcher />
                    <ThemeToggle />
                </nav>
            </div>
        </header>
    );
}