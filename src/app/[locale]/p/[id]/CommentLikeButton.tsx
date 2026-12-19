"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { setCommentLike } from "@/lib/comment-likes/actions";

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg
      width="16"
      height="16"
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

const base =
  "inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 text-sm transition disabled:opacity-60";

export default function CommentLikeButton({
  commentId,
  initialCount,
  initialLiked,
  loggedIn,
}: {
  commentId: string;
  initialCount: number;
  initialLiked: boolean;
  loggedIn: boolean;
}) {
  const t = useTranslations("Comments");
  const tLikes = useTranslations("Likes");
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [burst, setBurst] = useState(0);
  const [pending, startTransition] = useTransition();

  if (!loggedIn) {
    return (
      <Link
        href="/login"
        aria-label={tLikes("loginToLike")}
        className={`${base} text-muted hover:text-accent`}
      >
        <Heart filled={false} />
        <span>{initialCount}</span>
      </Link>
    );
  }

  function toggle() {
    const next = !liked;
    setLiked(next);
    setCount((c) => c + (next ? 1 : -1));
    if (next) setBurst((b) => b + 1);
    startTransition(async () => {
      const res = await setCommentLike(commentId, next);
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
      aria-label={liked ? t("unlikeComment") : t("likeComment")}
      className={`${base} ${liked ? "text-accent" : "text-muted hover:text-accent"}`}
    >
      <span
        key={burst}
        className={burst > 0 && liked ? "heart-pop inline-flex" : "inline-flex"}
      >
        <Heart filled={liked} />
      </span>
      <span>{count}</span>
    </button>
  );
}