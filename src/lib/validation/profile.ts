import { z } from "zod";
import { DISCIPLINES } from "@/lib/disciplines";

export const profileSchema = z.object({
    displayName: z.string().min(1).max(60),
    bio: z.string().max(500),
    discipline: z.union([z.enum(DISCIPLINES), z.literal("")]),
});