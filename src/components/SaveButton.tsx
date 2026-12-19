"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { setSave } from "@/lib/saves/actions";

const base =
  "inline-flex shrink-0 items-center justify-center rounded-full transition disabled:opacity-60";
const normal = "h-11 w-11 border border-line bg-surface hover:border-accent";
const onImage =
  "h-10 w-10 bg-black/55 text-white backdrop-blur-sm hover:bg-black/75";

function Bookmark({ filled }: { filled: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
    </svg>
  );
}

export default function SaveButton({
  projectId,
  initialSaved,
  loggedIn,
  overlay = false,
}: {
  projectId: string;
  initialSaved: boolean;
  loggedIn: boolean;
  overlay?: boolean;
}) {
  const t = useTranslations("Saves");
  const [saved, setSaved] = useState(initialSaved);
  const [burst, setBurst] = useState(0);
  const [pending, startTransition] = useTransition();

  const look = overlay ? onImage : normal;

  if (!loggedIn) {
    return (
      <Link
        href="/login"
        aria-label={t("loginToSave")}
        className={`${base} ${look} ${overlay ? "" : "text-fg"}`}
      >
        <Bookmark filled={false} />
      </Link>
    );
  }

  function toggle() {
    const next = !saved;
    setSaved(next);
    if (next) setBurst((b) => b + 1);
    startTransition(async () => {
      const res = await setSave(projectId, next);
      if (!res.ok) setSaved(!next);
    });
  }

  const color = overlay ? "" : saved ? "text-accent" : "text-fg";

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={saved}
      aria-label={saved ? t("unsave") : t("save")}
      className={`${base} ${look} ${color}`}
    >
      <span
        key={burst}
        className={burst > 0 && saved ? "heart-pop inline-flex" : "inline-flex"}
      >
        <Bookmark filled={saved} />
      </span>
    </button>
  );
}