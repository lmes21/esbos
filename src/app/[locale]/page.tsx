import { setRequestLocale } from "next-intl/server";
import LandingScroll, { type LandingProject } from "@/components/LandingScroll";
import { projectImageUrl } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";

type Row = { id: string; title: string; project_images: { path: string; position: number }[] };

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    const { data } = await supabase
        .from("projects")
        .select("id, title, project_images(path, position)")
        .order("created_at", { ascending: false })
        .limit(40);

    const pool: LandingProject[] = ((data ?? []) as unknown as Row[])
        .filter((p) => p.project_images.length > 0)
        .map((p) => {
            const cover = [...p.project_images].sort((a, b) => a.position - b.position)[0];
            return { id: p.id, title: p.title, url: projectImageUrl(cover.path) };
        });

    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    return (
        <main>
            <LandingScroll projects={pool.slice(0, 12)} loggedIn={!!user} />
        </main>
    );
}