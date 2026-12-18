"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import ScriptTitle from "@/components/ScriptTitle";
import { pillGhost, pillPrimary } from "@/components/ui";
import { Link } from "@/i18n/navigation";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("States");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex max-w-xl flex-col items-center gap-6 px-4 py-24 text-center sm:px-8">
      <p className="font-display text-8xl uppercase leading-none text-num">
        Ups
      </p>
      <h1 className="font-display text-4xl uppercase tracking-tight sm:text-5xl">
        <ScriptTitle text={t("errorTitle")} />
      </h1>
      <p className="text-muted">{t("errorText")}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className={pillPrimary}>
          {t("retry")}
        </button>
        <Link href="/" className={pillGhost}>
          {t("home")}
        </Link>
      </div>
    </main>
  );
}