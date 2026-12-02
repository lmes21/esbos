"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { projectSchema } from "@/lib/validation/project";

export type CreateProjectResult =
    | { status: "ok"; id: string }
    | { status: "error"; error: "invalid" | "generic" };

export async function createProject(input: unknown): Promise<CreateProjectResult> {
    const parsed = projectSchema.safeParse(input);
    if (!parsed.success) return { status: "error", error: "invalid" };
    const p = parsed.data;

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { status: "error", error: "generic" };

    // Las imágenes deben estar en la carpeta del propio usuario y de este proyecto
    const prefix = `${user.id}/${p.id}/`;
    const pathsOk = p.images.every(
        (img) =>
            img.path.startsWith(prefix) &&
            /^[\w-]+\.webp$/.test(img.path.slice(prefix.length)),
    );
    if (!pathsOk) return { status: "error", error: "invalid" };

    const { error: projectError } = await supabase.from("projects").insert({
        id: p.id,
        author_id: user.id,
        title: p.title,
        description: p.description,
        discipline: p.discipline,
        tags: p.tags,
        status: p.status,
        seeking_collaborators: p.seekingCollaborators,
    });
    if (projectError) return { status: "error", error: "generic" };

    const { error: imagesError } = await supabase.from("project_images").insert(
        p.images.map((img, i) => ({
            project_id: p.id,
            path: img.path,
            position: i,
            alt_text: img.alt.trim() || null,
        })),
    );
    if (imagesError) {
        await supabase.from("projects").delete().eq("id", p.id);
        return { status: "error", error: "generic" };
    }

    revalidatePath("/", "layout");
    return { status: "ok", id: p.id };
}