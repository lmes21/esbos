"use server";

import { createClient } from "@/lib/supabase/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type CollabResult =
    | { ok: true }
    | { ok: false; error: "invalid" | "login" | "short" | "duplicate" | "unavailable" };

export async function sendCollabRequest(
    projectId: string,
    message: string,
    contact: string,
): Promise<CollabResult> {
    if (!UUID_RE.test(projectId)) return { ok: false, error: "invalid" };

    const msg = message.trim();
    const ct = contact.trim();
    if (msg.length < 10) return { ok: false, error: "short" };
    if (msg.length > 1000 || ct.length > 200) return { ok: false, error: "invalid" };

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "login" };

    const { data: project } = await supabase
        .from("projects")
        .select("author_id, seeking_collaborators")
        .eq("id", projectId)
        .maybeSingle();
    if (!project || !project.seeking_collaborators || project.author_id === user.id) {
        return { ok: false, error: "unavailable" };
    }

    const { error } = await supabase.from("collab_requests").insert({
        project_id: projectId,
        sender_id: user.id,
        recipient_id: project.author_id,
        message: msg,
        contact: ct || null,
    });
    if (error) {
        if (error.code === "23505") return { ok: false, error: "duplicate" };
        console.error("sendCollabRequest falló:", error.code, error.message);
        return { ok: false, error: "unavailable" };
    }
    return { ok: true };
}

export async function respondCollabRequest(requestId: string, accept: boolean): Promise<{ ok: boolean }> {
    if (!UUID_RE.test(requestId)) return { ok: false };

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false };

    const { data, error } = await supabase
        .from("collab_requests")
        .update({ status: accept ? "accepted" : "declined", responded_at: new Date().toISOString() })
        .eq("id", requestId)
        .eq("recipient_id", user.id)
        .eq("status", "pending")
        .select("id");

    if (error) {
        console.error("respondCollabRequest falló:", error.code, error.message);
        return { ok: false };
    }
    return { ok: (data ?? []).length > 0 };
}