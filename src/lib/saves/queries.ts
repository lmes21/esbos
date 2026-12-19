import type { SupabaseClient } from "@supabase/supabase-js";

export async function getSavedIds(
  supabase: SupabaseClient,
  userId: string | undefined,
  projectIds: string[],
): Promise<Set<string>> {
  if (!userId || projectIds.length === 0) return new Set();
  const { data } = await supabase
    .from("saves")
    .select("project_id")
    .eq("user_id", userId)
    .in("project_id", projectIds);
  return new Set((data ?? []).map((r) => r.project_id as string));
}