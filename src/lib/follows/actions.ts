"use server";

import { createClient } from "@/lib/supabase/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function setFollow(targetId: string, follow: boolean): Promise<{ ok: boolean }> {
    if (!UUID_RE.test(targetId)) return { ok: false };

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user || user.id === targetId) return { ok: false };

    const { error } = follow
        ? await supabase.from("follows").insert({ follower_id: user.id, following_id: targetId })
        : await supabase.from("follows").delete().eq("follower_id", user.id).eq("following_id", targetId);

    // 23505 = ya lo seguías: el resultado deseado ya se cumple
    if (error && error.code !== "23505") {
        console.error("setFollow falló:", error.code, error.message);
        return { ok: false };
    }
    return { ok: true };
}