import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type ProjectDetail = {
  id: string;
  author_id: string;
  title: string;
  description: string;
  status: "in_progress" | "finished";
  discipline: string;
  tags: string[];
  seeking_collaborators: boolean;
  created_at: string;
  author: {
    username: string;
    display_name: string;
    avatar_path: string | null;
  };
  project_images: { path: string; position: number; alt_text: string | null }[];
};

export const getProjectDetail = cache(async (id: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select(
      "id, author_id, title, description, status, discipline, tags, seeking_collaborators, created_at, author:profiles(username, display_name, avatar_path), project_images(path, position, alt_text)",
    )
    .eq("id", id)
    .maybeSingle();
  return data as unknown as ProjectDetail | null;
});

export const getProfileByUsername = cache(async (username: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, discipline, avatar_path")
    .eq("username", username.toLowerCase())
    .maybeSingle();
  return data;
});