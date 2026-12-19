import { z } from "zod";
import { DISCIPLINES } from "@/lib/disciplines";
import { PROJECT_STATUSES } from "@/lib/projects";

// Cada campo, si es inválido, se descarta en vez de dar error
export const feedFiltersSchema = z.object({
  discipline: z.enum(DISCIPLINES).optional().catch(undefined),
  status: z.enum(PROJECT_STATUSES).optional().catch(undefined),
  tag: z
    .string()
    .regex(/^[\p{L}\p{N}-]{1,30}$/u)
    .optional()
    .catch(undefined),
  collab: z.literal("1").optional().catch(undefined),
  scope: z.literal("following").optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(500).catch(1),
});

export type FeedFilters = z.infer<typeof feedFiltersSchema>;

// Parámetros de URL para un filtro y una página dados
export function buildFeedQuery(f: FeedFilters, page: number) {
  const q: Record<string, string> = {};
  if (f.scope) q.scope = f.scope;
  if (f.discipline) q.discipline = f.discipline;
  if (f.status) q.status = f.status;
  if (f.tag) q.tag = f.tag;
  if (f.collab) q.collab = "1";
  if (page > 1) q.page = String(page);
  return q;
}