import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import ProjectForm from "./ProjectForm";

export default async function NewProjectPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations("Projects");

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect(`/${locale}/login`);

    const { data: profile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .single();
    if (!profile) redirect(`/${locale}`);

    return (
        <main className="mx-auto max-w-xl space-y-6 px-4 py-10">
            <h1 className="font-display text-4xl uppercase tracking-tight">{t("newTitle")}</h1>
            <ProjectForm userId={user.id} username={profile.username} />
        </main>
    );
}