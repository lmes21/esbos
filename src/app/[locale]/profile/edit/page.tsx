import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import AvatarUploader from "./AvatarUploader";
import ProfileForm from "./ProfileForm";
import DeleteAccountForm from "./DeleteAccountForm";

export default async function EditProfilePage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations("Profile");

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect(`/${locale}/login`);

    const { data: profile } = await supabase
        .from("profiles")
        .select("username, display_name, bio, discipline, avatar_path")
        .eq("id", user.id)
        .single();
    if (!profile) redirect(`/${locale}`);

    return (
        <main className="mx-auto max-w-md space-y-6 px-4 py-10">
            <h1 className="font-display text-4xl uppercase tracking-tight">{t("editTitle")}</h1>
            <AvatarUploader userId={user.id} path={profile.avatar_path} name={profile.display_name} />
            <ProfileForm
                displayName={profile.display_name}
                bio={profile.bio ?? ""}
                discipline={profile.discipline ?? ""}
            />
            <Link href={`/u/${profile.username}`} className="inline-block text-sm font-medium text-accent underline">
                {t("viewProfile")}
            </Link>
            <DeleteAccountForm username={profile.username} />
        </main>
    );
}