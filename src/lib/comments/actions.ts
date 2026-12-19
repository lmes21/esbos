"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const commentSchema = z.object({
  projectId: z.uuid(),
  parentId: z.uuid().optional(),
  body: z.string().min(1).max(1000),
});

export type CommentState =
  | { status: "idle" }
  | { status: "success" }
  | {
      status: "error";
      error: "invalid" | "auth" | "rateLimit" | "generic";
      body?: string;
    };

export async function addComment(
  _prev: CommentState,
  formData: FormData,
): Promise<CommentState> {
  const body = String(formData.get("body") ?? "")
    .replace(/\r\n/g, "\n")
    .trim();
  const rawParent = String(formData.get("parentId") ?? "");
  const parsed = commentSchema.safeParse({
    projectId: String(formData.get("projectId") ?? ""),
    parentId: rawParent || undefined,
    body,
  });
  if (!parsed.success) return { status: "error", error: "invalid", body };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", error: "auth", body };

  const { error } = await supabase.from("comments").insert({
    project_id: parsed.data.projectId,
    author_id: user.id,
    parent_id: parsed.data.parentId ?? null,
    body: parsed.data.body,
  });
  if (error) {
    return {
      status: "error",
      error: error.message.includes("rate_limit")
        ? "rateLimit"
        : error.message.includes("invalid_parent")
          ? "invalid"
          : "generic",
      body,
    };
  }

  revalidatePath("/", "layout");
  return { status: "success" };
}

export async function deleteComment(formData: FormData): Promise<void> {
  const id = z.uuid().safeParse(String(formData.get("commentId") ?? ""));
  if (!id.success) return;

  const supabase = await createClient();
  // RLS solo deja borrar tus comentarios o los de tus proyectos
  await supabase.from("comments").delete().eq("id", id.data);
  revalidatePath("/", "layout");
}