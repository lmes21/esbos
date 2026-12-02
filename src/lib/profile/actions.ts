"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validation/profile";

export type ProfileState =
    | { status: "idle" }
    | { status: "success" }
    | { status: "error"; error: "invalid" | "generic" };

export async function updateProfile(
    _prev: ProfileState,
    formData: FormData,
): Promise<ProfileState> {
    const parsed = profileSchema.safeParse({
        displayName: String(formData.get("displayName") ?? "").trim(),
        bio: String(formData.get("bio") ?? "").replace(/\r\n/g, "\n").trim(),
        discipline: String(formData.get("discipline") ?? ""),
    });
    if (!parsed.success) return { status: "error", error: "invalid" };

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { status: "error", error: "generic" };

    const { displayName, bio, discipline } = parsed.data;
    const { error } = await supabase
        .from("profiles")
        .update({
            display_name: displayName,
            bio: bio || null,
            discipline: discipline || null,
        })
        .eq("id", user.id);
    if (error) return { status: "error", error: "generic" };

    revalidatePath("/", "layout");
    return { status: "success" };
}

export async function setAvatar(path: string): Promise<{ ok: boolean }> {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false };

    // Solo se acepta una ruta dentro de la carpeta del propio usuario
    if (!new RegExp(`^${user.id}/\\d{10,}\\.webp$`).test(path)) return { ok: false };

    const { data: current } = await supabase
        .from("profiles")
        .select("avatar_path")
        .eq("id", user.id)
        .single();

    const { error } = await supabase
        .from("profiles")
        .update({ avatar_path: path })
        .eq("id", user.id);
    if (error) return { ok: false };

    if (current?.avatar_path && current.avatar_path !== path) {
        await supabase.storage.from("avatars").remove([current.avatar_path]);
    }
    return { ok: true };
}