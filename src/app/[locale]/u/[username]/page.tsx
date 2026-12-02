import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Avatar from "@/components/Avatar";
import { Link } from "@/i18n/navigation";
import { avatarUrl } from "@/lib/avatar";
import { createClient } from "@/lib/supabase/server";
import ProjectCard, { type ProjectCardData } from "@/components/ProjectCard";

export default async function PublicProfilePage({
    params,
}: {
    params: Promise<{ locale: string; username: string }>;
}) {
    const { locale, username } = await params;
    setRequestLocale(locale);
    const t = await getTranslations("Profile");
    const tDisc = await getTranslations("Disciplines");

    const supabase = await createClient();
    const { data: profile } = await supabase
        .from("profiles")
        .select("id, username, display_name, bio, discipline, avatar_path")
        .eq("username", username.toLowerCase())
        .maybeSingle();
    if (!profile) notFound();

    const {
        data: { user },
    } = await supabase.auth.getUser();
    const isOwn = user?.id === profile.id;

    const tProj = await getTranslations("Projects");
    const { data: projects } = await supabase
        .from("projects")
        .select("id, title, status, discipline, tags, seeking_collaborators, project_images(path, position, alt_text)")
        .eq("author_id", profile.id)
        .order("created_at", { ascending: false });

    return (
        <main className="mx-auto max-w-2xl px-4 py-10">
            <div className="flex items-center gap-5">
                <Avatar url={avatarUrl(profile.avatar_path)} name={profile.display_name} size={112} />
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold">{profile.display_name}</h1>
                    <p className="text-neutral-500">@{profile.username}</p>
                    {profile.discipline && (
                        <span className="inline-block rounded-full bg-neutral-100 px-3 py-0.5 text-sm">
                            {tDisc(profile.discipline)}
                        </span>
                    )}
                </div>
            </div>

            <p className="mt-6 whitespace-pre-line text-neutral-800">
                {profile.bio ?? t("noBio")}
            </p>

            {isOwn && (
                <div className="mt-6 flex gap-3">
                    <Link href="/profile/edit" className="rounded-full border border-neutral-300 px-4 py-1.5 text-sm font-medium hover:border-neutral-900">
                        {t("edit")}
                    </Link>
                    <Link href="/projects/new" className="rounded-full bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-neutral-700">
                        {tProj("newButton")}
                    </Link>
                </div>
            )}

            <section className="mt-10">
                <h2 className="mb-4 text-xl font-bold">{tProj("myProjects")}</h2>
                {projects && projects.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {(projects as ProjectCardData[]).map((p) => (
                            <ProjectCard key={p.id} project={p} />
                        ))}
                    </div>
                ) : (
                    <p className="text-neutral-500">{tProj("noProjects")}</p>
                )}
            </section>
        </main>
    );
}