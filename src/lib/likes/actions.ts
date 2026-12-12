"use server";

import { createClient } from "@/lib/supabase/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function setLike(projectId: string, liked: boolean): Promise<{ ok: boolean }> {
    if (!UUID_RE.test(projectId)) return { ok: false };

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false };

    const { error } = liked
        ? await supabase.from("likes").insert({ user_id: user.id, project_id: projectId })
        : await supabase.from("likes").delete().eq("user_id", user.id).eq("project_id", projectId);

    // 23505 = ya existía ese me gusta: el resultado deseado ya se cumple
    if (error && error.code !== "23505") {
        console.error("setLike falló:", error.code, error.message);
        return { ok: false };
    }
    return { ok: true };
}