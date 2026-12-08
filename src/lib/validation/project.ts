import { z } from "zod";
import { DISCIPLINES } from "@/lib/disciplines";
import { PROJECT_STATUSES } from "@/lib/projects";
import { normalizeTags } from "@/lib/tags";

const tagSchema = z.string().regex(/^[\p{L}\p{N}-]{1,30}$/u);

export const projectSchema = z.object({
    id: z.uuid(),
    title: z.string().trim().min(3).max(100),
    description: z.string().trim().min(1).max(5000),
    discipline: z.enum(DISCIPLINES),
    tags: z
        .array(z.string().max(60))
        .max(20)
        .transform(normalizeTags)
        .pipe(z.array(tagSchema).max(5)),
    status: z.enum(PROJECT_STATUSES),
    seekingCollaborators: z.boolean(),
    images: z
        .array(z.object({ path: z.string().max(200), alt: z.string().max(200) }))
        .min(1)
        .max(6),
});

export const projectUpdateSchema = projectSchema.omit({ images: true });