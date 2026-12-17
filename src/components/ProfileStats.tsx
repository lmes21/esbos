"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { setFollow } from "@/lib/follows/actions";

const btnBase =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-7 py-2.5 text-sm font-semibold transition disabled:opacity-60";

function Stat({ value, label }: { value: number; label: string }) {
    return (
        <div className="flex flex-col-reverse">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-display text-4xl leading-none text-num">{value}</dd>
        </div>
    );
}

const icon = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
};

export default function ProfileStats({
    profileId,
    projects,
    followers: initialFollowers,
    following,
    likes,
    isOwn,
    loggedIn,
    initiallyFollowing,
}: {
    profileId: string;
    projects: number;
    followers: number;
    following: number;
    likes: number;
    isOwn: boolean;
    loggedIn: boolean;
    initiallyFollowing: boolean;
}) {
    const t = useTranslations("Stats");
    const tf = useTranslations("Follow");
    const [isFollowing, setIsFollowing] = useState(initiallyFollowing);
    const [followers, setFollowers] = useState(initialFollowers);
    const [popping, setPopping] = useState(false);
    const [pending, startTransition] = useTransition();

    function toggle() {
        const next = !isFollowing;
        setIsFollowing(next);
        setFollowers((n) => n + (next ? 1 : -1));
        setPopping(true);
        startTransition(async () => {
            const res = await setFollow(profileId, next);
            if (!res.ok) {
                setIsFollowing(!next);
                setFollowers((n) => n + (next ? -1 : 1));
            }
        });
    }

    return (
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <dl className="flex gap-6 sm:gap-8">
                <Stat value={projects} label={t("projects")} />
                <Stat value={followers} label={t("followers")} />
                <Stat value={following} label={t("following")} />
                <Stat value={likes} label={t("likes")} />
            </dl>

            {!isOwn &&
                (loggedIn ? (
                    <button
                        type="button"
                        onClick={toggle}
                        disabled={pending}
                        aria-pressed={isFollowing}
                        aria-label={isFollowing ? tf("unfollow") : tf("follow")}
                        onAnimationEnd={() => setPopping(false)}
                        className={`${btnBase} ${popping ? "follow-pop" : ""} ${isFollowing
                                ? "border border-line bg-surface text-fg hover:border-accent"
                                : "bg-brand-grad text-brand-fg hover:opacity-90"
                            }`}
                    >
                        {isFollowing ? (
                            <svg {...icon}>
                                <path d="M5 12.5l4.5 4.5L19 7.5" />
                            </svg>
                        ) : (
                            <svg {...icon}>
                                <path d="M12 5v14M5 12h14" />
                            </svg>
                        )}
                        {isFollowing ? tf("following") : tf("follow")}
                    </button>
                ) : (
                    <Link
                        href="/login"
                        aria-label={tf("loginToFollow")}
                        className={`${btnBase} bg-brand-grad text-brand-fg hover:opacity-90`}
                    >
                        {tf("follow")}
                    </Link>
                ))}
        </div>
    );
}