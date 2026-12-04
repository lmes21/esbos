"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export type AccountState =
    | { status: "idle" }
    | { status: "error"; error: "confirm" | "auth" | "generic" };

async function removeFolder(supabase: SupabaseClient, bucket: string, folder: string) {
    const { data, error } = await supabase.storage.from(bucket).list(folder, { limit: 1000 });
    if (error) return false;

    const paths = (data ?? []).filter((f) => f.id).map((f) => `${folder}/${f.name}`);
    if (paths.length === 0) return true;

    const { error: removeError } = await supabase.storage.from(bucket).remove(paths);
    return !removeError;
}

export async function deleteAccount(
    _prev: AccountState,
    formData: FormData,
): Promise<AccountState> {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { status: "error", error: "auth" };

    const { data: profile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .single();
    if (!profile) return { status: "error", error: "generic" };

    // Confirmación: hay que escribir el nombre de usuario
    const typed = String(formData.get("confirm") ?? "").trim().toLowerCase();
    if (typed !== profile.username) return { status: "error", error: "confirm" };

    // 1. Borrar archivos (avatar y carpetas de cada proyecto)
    const { data: projects } = await supabase
        .from("projects")
        .select("id")
        .eq("author_id", user.id);

    const results = await Promise.all([
        removeFolder(supabase, "avatars", user.id),
        ...(projects ?? []).map((p: { id: string }) =>
            removeFolder(supabase, "project-images", `${user.id}/${p.id}`),
        ),
    ]);
    if (results.some((ok) => !ok)) return { status: "error", error: "generic" };

    // 2. Borrar el usuario (y, en cascada, todos sus datos)
    const { error } = await supabase.rpc("delete_my_account");
    if (error) return { status: "error", error: "generic" };

    // 3. Cerrar la sesión
    try {
        await supabase.auth.signOut();
    } catch {
        // la sesión ya no existe; se ignora
    }

    revalidatePath("/", "layout");
    redirect(`/${await getLocale()}`);
}