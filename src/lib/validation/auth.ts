import { z } from "zod";

export const signupSchema = z.object({
    displayName: z.string().min(1).max(60),
    username: z.string().regex(/^[a-z0-9_]{3,20}$/),
    email: z.email().max(254),
    password: z.string().min(8).max(72),
    ageConfirmed: z.literal("on"),
    acceptTerms: z.literal("on"),
});

export const loginSchema = z.object({
    email: z.email().max(254),
    password: z.string().min(1).max(72),
});

export const forgotPasswordSchema = z.object({
    email: z.email().max(254),
});

export const resetPasswordSchema = z
    .object({
        password: z.string().min(8).max(72),
        confirm: z.string().max(72),
    })
    .refine((data) => data.password === data.confirm, { path: ["confirm"] });