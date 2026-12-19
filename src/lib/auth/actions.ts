"use server";

import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
    forgotPasswordSchema,
    loginSchema,
    resetPasswordSchema,
    signupSchema,
} from "@/lib/validation/auth";

export type AuthErrorCode =
  | "invalid"
  | "usernameTaken"
  | "weakPassword"
  | "rateLimit"
  | "invalidCredentials"
  | "notConfirmed"
  | "expiredLink"
  | "samePassword"
  | "emailMismatch"
  | "generic";

export type AuthState =
    | { status: "idle" }
    | { status: "success" }
    | {
        status: "error";
        error: AuthErrorCode;
        values?: { displayName: string; username: string; email: string };
    };

const text = (formData: FormData, key: string) =>
    String(formData.get(key) ?? "").trim();

export async function signup(
    _prev: AuthState,
    formData: FormData,
): Promise<AuthState> {
    const values = {
        displayName: text(formData, "displayName"),
        username: text(formData, "username").toLowerCase(),
        email: text(formData, "email"),
    };

    const emailConfirm = text(formData, "emailConfirm");
    if (values.email.toLowerCase() !== emailConfirm.toLowerCase()) {
        return { status: "error", error: "emailMismatch", values };
    }

    const parsed = signupSchema.safeParse({
        ...values,
        password: String(formData.get("password") ?? ""),
        ageConfirmed: formData.get("ageConfirmed"),
        acceptTerms: formData.get("acceptTerms"),
    });
    if (!parsed.success) return { status: "error", error: "invalid", values };

    const { displayName, username, email, password } = parsed.data;
    const supabase = await createClient();

    const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", username)
        .maybeSingle();
    if (existing) return { status: "error", error: "usernameTaken", values };

    const locale = await getLocale();
    const { data: taken } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", values.username.toLowerCase())
      .maybeSingle();

    if (taken) {
      return { status: "error", error: "usernameTaken", values };
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?locale=${locale}`,
        data: { username, display_name: displayName, locale },
      },
    });

    if (error) {
        const code: AuthErrorCode =
            error.code === "weak_password"
                ? "weakPassword"
                : error.code === "over_email_send_rate_limit"
                    ? "rateLimit"
                    : "generic";
        return { status: "error", error: code, values };
    }

    return { status: "success" };
}

export async function login(
    _prev: AuthState,
    formData: FormData,
): Promise<AuthState> {
    const values = { displayName: "", username: "", email: text(formData, "email") };

    const parsed = loginSchema.safeParse({
        email: values.email,
        password: String(formData.get("password") ?? ""),
    });
    if (!parsed.success) return { status: "error", error: "invalid", values };

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);

    if (error) {
        const code: AuthErrorCode =
            error.code === "email_not_confirmed"
                ? "notConfirmed"
                : error.code === "invalid_credentials"
                    ? "invalidCredentials"
                    : "generic";
        return { status: "error", error: code, values };
    }

    const locale = await getLocale();
    redirect(`/${locale}`);
}

export async function logout() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    const locale = await getLocale();
    redirect(`/${locale}`);
}

export async function requestPasswordReset(
    _prev: AuthState,
    formData: FormData,
): Promise<AuthState> {
    const values = { displayName: "", username: "", email: text(formData, "email") };

    const parsed = forgotPasswordSchema.safeParse({ email: values.email });
    if (!parsed.success) return { status: "error", error: "invalid", values };

    const supabase = await createClient();
    const locale = await getLocale();
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?locale=${locale}&next=reset`,
    });

    if (error) {
        const code: AuthErrorCode =
            error.code === "over_email_send_rate_limit" ? "rateLimit" : "generic";
        return { status: "error", error: code, values };
    }

    // Mismo resultado exista o no la cuenta: no revelamos qué correos están registrados.
    return { status: "success" };
}

export async function resetPassword(
    _prev: AuthState,
    formData: FormData,
): Promise<AuthState> {
    const parsed = resetPasswordSchema.safeParse({
        password: String(formData.get("password") ?? ""),
        confirm: String(formData.get("confirm") ?? ""),
    });
    if (!parsed.success) return { status: "error", error: "invalid" };

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { status: "error", error: "expiredLink" };

    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) {
        const code: AuthErrorCode =
            error.code === "weak_password"
                ? "weakPassword"
                : error.code === "same_password"
                    ? "samePassword"
                    : "generic";
        return { status: "error", error: code };
    }

    // Cierra las demás sesiones abiertas con la contraseña anterior.
    await supabase.auth.signOut({ scope: "others" });

    const locale = await getLocale();
    redirect(`/${locale}`);
}