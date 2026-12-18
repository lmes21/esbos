import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

const url = (locale: string, path: string) => `${SITE_URL}/${locale}${path}`;

function entries(
  path: string,
  lastModified?: string,
  priority = 0.5,
): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, url(l, path)]),
  );
  return routing.locales.map((l) => ({
    url: url(l, path),
    lastModified: lastModified ? new Date(lastModified) : undefined,
    priority,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const [{ data: projects }, { data: profiles }] = await Promise.all([
    supabase
      .from("projects")
      .select("id, created_at")
      .order("created_at", { ascending: false })
      .limit(5000),
    supabase.from("profiles").select("username").limit(5000),
  ]);

  const latest = projects?.[0]?.created_at;

  return [
    ...entries("", latest, 1),
    ...entries("/feed", latest, 0.9),
    ...(projects ?? []).flatMap((p) =>
      entries(`/p/${p.id}`, p.created_at, 0.7),
    ),
    ...(profiles ?? []).flatMap((p) =>
      entries(`/u/${p.username}`, undefined, 0.6),
    ),
  ];
}