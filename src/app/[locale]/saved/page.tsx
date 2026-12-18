import { getTranslations, setRequestLocale } from "next-intl/server";
import ProjectCard, { type ProjectCardData } from "@/components/ProjectCard";
import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function SavedPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations("Saves");

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return redirect({ href: "/login", locale });

    const { data } = await supabase
        .from("saves")
        .select(
            "created_at, project:projects(id, title, status, discipline, tags, seeking_collaborators, author:profiles(username, display_name, avatar_path), project_images(path, position, alt_text), likes(count))",
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    const projects = ((data ?? []) as unknown as { project: ProjectCardData | null }[])
        .map((row) => row.project)
        .filter((p): p is ProjectCardData => p !== null);

    return (
        <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-8">
            <h1 className="font-display text-5xl uppercase tracking-tight sm:text-6xl">{t("title")}</h1>

            {projects.length > 0 ? (
                <div className="grid items-start gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                    {projects.map((p, i) => (
                        <ProjectCard key={p.id} project={p} priority={i < 4} />
                    ))}
                </div>
            ) : (
                <p className="py-10 text-center text-muted">{t("empty")}</p>
            )}
        </main>
    );
}