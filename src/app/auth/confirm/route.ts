import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server"; // usa el mismo import que auth/callback/route.ts

const ALLOWED: EmailOtpType[] = ["email", "signup", "recovery"];

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const locale = searchParams.get("locale") === "ca" ? "ca" : "es";
  const isRecovery = type === "recovery";

  const fail = isRecovery
    ? `/${locale}/forgot-password?error=link`
    : `/${locale}/login?error=confirm`;

  if (!tokenHash || !type || !ALLOWED.includes(type)) {
    return NextResponse.redirect(`${origin}${fail}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
  if (error) return NextResponse.redirect(`${origin}${fail}`);

  return NextResponse.redirect(
    `${origin}/${locale}${isRecovery ? "/reset-password" : ""}`,
  );
}