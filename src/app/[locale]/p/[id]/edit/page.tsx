import { notFound, redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import EditProjectForm, { type EditableProject } from "./EditProjectForm";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditProjectPage({
    params,
}: {
    params: Promise<{ locale: string; id: string }>;
}) {
    const { locale, id } = await params;
    setRequestLocale(locale);
    if (!UUID_RE.test(id)) notFound();

    const t = await getTranslations("Projects");

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect(`/${locale}/login`);

    // Solo el autor puede editar: si el proyecto no es tuyo, se comporta como si no existiera
    const { data } = await supabase
        .from("projects")
        .select("id, title, description, discipline, tags, status, seeking_collaborators")
        .eq("id", id)
        .eq("author_id", user.id)
        .maybeSingle();
    const project = data as unknown as EditableProject | null;
    if (!project) notFound();

    return (
        <main className="mx-auto max-w-xl space-y-6 px-4 py-10">
            <h1 className="text-2xl font-bold">{t("editTitle")}</h1>
            <EditProjectForm project={project} />
        </main>
    );
}