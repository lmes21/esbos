import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get("code");
    const locale = searchParams.get("locale") === "ca" ? "ca" : "es";
    // Lista cerrada: solo se admite "reset", así no hay redirecciones abiertas.
    const isReset = searchParams.get("next") === "reset";

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) {
            const destination = isReset ? `/${locale}/reset-password` : `/${locale}`;
            return NextResponse.redirect(`${origin}${destination}`);
        }
    }

    const failure = isReset
        ? `/${locale}/forgot-password?error=link`
        : `/${locale}/login?error=confirm`;
    return NextResponse.redirect(`${origin}${failure}`);
}