"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { projectSchema } from "@/lib/validation/project";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { z } from "zod";

export type CreateProjectResult =
    | { status: "ok"; id: string }
    | { status: "error"; error: "invalid" | "rateLimit" | "generic" };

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
    if (projectError) {
        return {
            status: "error",
            error: projectError.message.includes("rate_limit") ? "rateLimit" : "generic",
        };
    }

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

export type UpdateProjectResult =
    | { status: "ok" }
    | { status: "error"; error: "invalid" | "generic" };

export async function updateProject(input: unknown): Promise<UpdateProjectResult> {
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

    // 1) Datos del proyecto. Solo se edita si es tuyo.
    const { data: updated, error } = await supabase
        .from("projects")
        .update({
            title: p.title,
            description: p.description,
            discipline: p.discipline,
            tags: p.tags,
            status: p.status,
            seeking_collaborators: p.seekingCollaborators,
        })
        .eq("id", p.id)
        .eq("author_id", user.id)
        .select("id");
    if (error || !updated || updated.length === 0) return { status: "error", error: "generic" };

    // 2) Imágenes: recordamos las anteriores para borrar del almacenamiento las que sobran
    const { data: before } = await supabase
        .from("project_images")
        .select("path")
        .eq("project_id", p.id);

    const { error: imagesError } = await supabase.rpc("replace_project_images", {
        p_project_id: p.id,
        p_images: p.images.map((img) => ({ path: img.path, alt: img.alt.trim() })),
    });
    if (imagesError) return { status: "error", error: "generic" };

    const keep = new Set(p.images.map((img) => img.path));
    const removed = (before ?? [])
        .map((row: { path: string }) => row.path)
        .filter((path: string) => !keep.has(path));
    if (removed.length > 0) {
        await supabase.storage.from("project-images").remove(removed);
    }

    revalidatePath("/", "layout");
    return { status: "ok" };
}

export async function deleteProject(formData: FormData): Promise<void> {
    const id = z.uuid().safeParse(String(formData.get("projectId") ?? ""));
    if (!id.success) return;

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: images } = await supabase
        .from("project_images")
        .select("path")
        .eq("project_id", id.data);

    // Solo se borra si el proyecto es tuyo; las imágenes y comentarios caen en cascada
    const { data: deleted } = await supabase
        .from("projects")
        .delete()
        .eq("id", id.data)
        .eq("author_id", user.id)
        .select("id");
    if (!deleted || deleted.length === 0) return;

    const paths = (images ?? []).map((i: { path: string }) => i.path);
    if (paths.length > 0) {
        await supabase.storage.from("project-images").remove(paths);
    }

    revalidatePath("/", "layout");
    redirect(`/${await getLocale()}/feed`);
}