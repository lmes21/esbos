"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export type ResendResult =
  | { status: "sent" }
  | { status: "error"; error: "invalid" | "rateLimit" | "unknown" };

const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");

export async function resendConfirmation(email: string): Promise<ResendResult> {
  const clean = email.trim().toLowerCase();
  if (clean.length > 254 || !/^\S+@\S+\.\S+$/.test(clean)) {
    return { status: "error", error: "invalid" };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  const supabase = await createClient();

  const { data: allowed, error: rpcError } = await supabase.rpc(
    "register_resend",
    {
      p_email_hash: hash(clean),
      p_ip_hash: hash(ip),
    },
  );
  if (rpcError) return { status: "error", error: "unknown" };
  if (!allowed) return { status: "error", error: "rateLimit" };

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: clean,
  });
  if (error) {
    if (error.status === 429) return { status: "error", error: "rateLimit" };
    return { status: "error", error: "unknown" };
  }

  return { status: "sent" };
}