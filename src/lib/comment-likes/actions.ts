"use server";

import { createClient } from "@/lib/supabase/server";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function setCommentLike(
  commentId: string,
  liked: boolean,
): Promise<{ ok: boolean }> {
  if (!UUID_RE.test(commentId)) return { ok: false };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { error } = liked
    ? await supabase
        .from("comment_likes")
        .insert({ user_id: user.id, comment_id: commentId })
    : await supabase
        .from("comment_likes")
        .delete()
        .eq("user_id", user.id)
        .eq("comment_id", commentId);

  if (error && error.code !== "23505") {
    console.error("setCommentLike falló:", error.code, error.message);
    return { ok: false };
  }
  return { ok: true };
}