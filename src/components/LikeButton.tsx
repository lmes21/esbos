"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { setLike } from "@/lib/likes/actions";

const base =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium transition hover:border-accent disabled:opacity-60";

function Heart({ filled }: { filled: boolean }) {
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
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
        </svg>
    );
}

export default function LikeButton({
    projectId,
    initialCount,
    initialLiked,
    loggedIn,
}: {
    projectId: string;
    initialCount: number;
    initialLiked: boolean;
    loggedIn: boolean;
}) {
    const t = useTranslations("Likes");
    const [liked, setLiked] = useState(initialLiked);
    const [count, setCount] = useState(initialCount);
    const [burst, setBurst] = useState(0); // cambia en cada "me gusta" para reiniciar la animación
    const [pending, startTransition] = useTransition();

    if (!loggedIn) {
        return (
            <Link
                href="/login"
                aria-label={`${t("loginToLike")}, ${t("count", { count })}`}
                className={`${base} text-fg`}
            >
                <Heart filled={false} />
                <span>{count}</span>
            </Link>
        );
    }

    function toggle() {
        const next = !liked;
        setLiked(next);
        setCount((c) => c + (next ? 1 : -1));
        if (next) setBurst((b) => b + 1);
        startTransition(async () => {
            const res = await setLike(projectId, next);
            if (!res.ok) {
                setLiked(!next);
                setCount((c) => c + (next ? -1 : 1));
            }
        });
    }

    return (
        <button
            type="button"
            onClick={toggle}
            disabled={pending}
            aria-pressed={liked}
            aria-label={`${liked ? t("unlike") : t("like")}, ${t("count", { count })}`}
            className={`${base} ${liked ? "text-accent" : "text-fg"}`}
        >
            <span className="relative inline-flex">
                {burst > 0 && liked && (
                    <span
                        key={`ring-${burst}`}
                        aria-hidden="true"
                        className="heart-ring pointer-events-none absolute -inset-1 rounded-full border-2 border-current"
                    />
                )}
                <span key={`heart-${burst}`} className={burst > 0 && liked ? "heart-pop inline-flex" : "inline-flex"}>
                    <Heart filled={liked} />
                </span>
            </span>
            <span>{count}</span>
        </button>
    );
}