export const PROJECT_STATUSES = ["in_progress", "finished"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export function projectImageUrl(path: string) {
    return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/project-images/${path}`;
}