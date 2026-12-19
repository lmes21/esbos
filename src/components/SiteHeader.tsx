import { getTranslations } from "next-intl/server";
import InboxLink from "@/components/InboxLink";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import NavLink from "@/components/NavLink";
import ThemeToggle from "@/components/ThemeToggle";
import { Link } from "@/i18n/navigation";
import { logout } from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/user";

const cta =
    "inline-flex min-h-11 items-center rounded-full bg-brand-grad px-6 py-2.5 text-sm font-semibold text-brand-fg transition hover:opacity-90";

export default async function SiteHeader() {
    const t = await getTranslations("Header");
    const tAuth = await getTranslations("Auth");
    const tSaves = await getTranslations("Saves");

    const supabase = await createClient();
    const user = await getUser();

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
        <header>
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-5 sm:px-8">
                <Link href="/" className="font-display text-3xl uppercase tracking-wide text-accent">
                    Esbós
                </Link>
                <nav
                    aria-label={t("label")}
                    className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium"
                >
                    <NavLink href="/feed">{tAuth("nav.explore")}</NavLink>

                    {user ? (
                        <>
                            {username && <NavLink href={`/u/${username}`}>{t("myBook")}</NavLink>}
                            <NavLink href="/saved">{tSaves("title")}</NavLink>
                            <InboxLink userId={user.id} className="hover:text-accent" />
                            <form action={logout}>
                                <button type="submit" className="hover:text-accent">
                                    {tAuth("nav.logout")}
                                </button>
                            </form>
                        </>
                    ) : (
                        <Link href="/login" className="hover:text-accent">
                            {tAuth("nav.login")}
                        </Link>
                    )}

                    <LanguageSwitcher />
                    <ThemeToggle />

                    {user ? (
                        <Link href="/projects/new" className={cta}>
                            {t("upload")}
                        </Link>
                    ) : (
                        <Link href="/signup" className={cta}>
                            {t("createAccount")}
                        </Link>
                    )}
                </nav>
            </div>
        </header>
    );
}