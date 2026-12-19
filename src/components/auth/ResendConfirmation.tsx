"use client";

import { useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { resendConfirmation } from "@/lib/auth/resend";

const COOLDOWN = 60;

export function ResendConfirmation({ email }: { email: string }) {
  const t = useTranslations("Auth.resend");
  const [seconds, setSeconds] = useState(COOLDOWN);
  const [message, setMessage] = useState<"sent" | "rateLimit" | "error" | null>(
    null,
  );
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  function onClick() {
    setMessage(null);
    startTransition(async () => {
      const result = await resendConfirmation(email);
      if (result.status === "sent") {
        setMessage("sent");
      } else {
        setMessage(result.error === "rateLimit" ? "rateLimit" : "error");
      }
      setSeconds(COOLDOWN);
    });
  }

  return (
    <div className="mt-6 text-center text-sm text-muted">
      <p>{t("prompt")}</p>
      <button
        type="button"
        onClick={onClick}
        disabled={pending || seconds > 0}
        className="mt-2 font-medium text-accent underline underline-offset-4 disabled:cursor-not-allowed disabled:no-underline disabled:opacity-60"
      >
        {seconds > 0 ? t("wait", { seconds }) : t("button")}
      </button>
      {message && (
        <p role="status" className="mt-2">
          {t(message)}
        </p>
      )}
      <p className="mt-4 text-xs">{t("expiry")}</p>
    </div>
  );
}