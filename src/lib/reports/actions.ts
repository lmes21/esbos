"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const reportSchema = z.object({
    targetType: z.enum(["project", "comment"]),
    targetId: z.uuid(),
    reason: z.enum(["spam", "inappropriate", "harassment", "copyright", "other"]),
    details: z.string().max(500),
});

export type ReportState =
    | { status: "idle" }
    | { status: "success" }
    | { status: "error"; error: "invalid" | "auth" | "generic" };

export async function createReport(
    _prev: ReportState,
    formData: FormData,
): Promise<ReportState> {
    const parsed = reportSchema.safeParse({
        targetType: String(formData.get("targetType") ?? ""),
        targetId: String(formData.get("targetId") ?? ""),
        reason: String(formData.get("reason") ?? ""),
        details: String(formData.get("details") ?? "").replace(/\r\n/g, "\n").trim(),
    });
    if (!parsed.success) return { status: "error", error: "invalid" };

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { status: "error", error: "auth" };

    const { targetType, targetId, reason, details } = parsed.data;

    // El contenido reportado debe existir y ser visible para ti
    const { data: target } = await supabase
        .from(targetType === "project" ? "projects" : "comments")
        .select("id")
        .eq("id", targetId)
        .maybeSingle();
    if (!target) return { status: "error", error: "invalid" };

    const { error } = await supabase.from("reports").insert({
        reporter_id: user.id,
        target_type: targetType,
        target_id: targetId,
        reason,
        details: details || null,
    });
    // 23505 = ya lo habías reportado: lo damos por bueno
    if (error && error.code !== "23505") return { status: "error", error: "generic" };

    return { status: "success" };
}