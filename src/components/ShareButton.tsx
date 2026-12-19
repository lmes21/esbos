"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";

const base =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface transition hover:border-accent";

export default function ShareButton({ title }: { title: string }) {
  const t = useTranslations("Share");
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}`;
    const nativeShare =
      typeof navigator.share === "function" &&
      window.matchMedia("(pointer: coarse)").matches;

    if (nativeShare) {
      try {
        await navigator.share({ title, url });
      } catch {
        // la persona cerró el menú de compartir: no hay nada que hacer
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // sin permiso para el portapapeles: no mostramos nada
    }
  }

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={share}
        aria-label={t("share")}
        className={`${base} ${copied ? "text-accent" : "text-fg"}`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {copied ? (
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          ) : (
            <>
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="M8.6 10.6l6.8-4M8.6 13.4l6.8 4" />
            </>
          )}
        </svg>
      </button>
      <span
        role="status"
        className={
          copied
            ? "pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-fg px-3 py-1 text-xs font-medium text-page"
            : "sr-only"
        }
      >
        {copied ? t("copied") : ""}
      </span>
    </span>
  );
}