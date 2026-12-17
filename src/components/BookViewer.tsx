"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export type BookProject = {
    id: string;
    title: string;
    description: string;
    discipline: string;
    status: string;
    collab: boolean;
    year: number;
    likes: number;
    tags: string[];
    images: { url: string; alt: string }[];
};

const hidden: CSSProperties = { backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };
const STRIP_H = ["100%", "72%", "88%", "62%"];
const EASE = "cubic-bezier(.645,.045,.355,1)";

function TitleLine({ text }: { text: string }) {
    const words = text.trim().split(/\s+/);
    if (words.length < 2) return <>{text}</>;
    const last = words.pop();
    return (
        <>
            {words.join(" ")}{" "}
            <span className="font-script text-[1.15em] normal-case text-[#7a1650]">{last}</span>
        </>
    );
}

function LikesBadge({ count }: { count: number }) {
    const t = useTranslations("Likes");
    return (
        <span className="inline-flex items-center gap-1 text-xs text-ink-muted" aria-label={t("count", { count })}>
            <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill={count > 0 ? "#7a1650" : "none"}
                stroke="#7a1650"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
            </svg>
            <span aria-hidden="true">{count}</span>
        </span>
    );
}

function ArtFace({ p, page }: { p: BookProject; page: number }) {
    const cover = p.images[0];
    return (
        <div className="flex h-full flex-col bg-paper p-10 text-ink">
            <div className="min-h-0 flex-1 overflow-hidden rounded-md bg-[#f1dce6]">
                {cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover.url} alt={cover.alt} className="h-full w-full object-cover" />
                )}
            </div>
            <div className="mt-3 flex justify-between gap-4 text-xs text-ink-muted">
                <span>{page}</span>
                <span className="truncate">{p.discipline} · {p.year}</span>
            </div>
        </div>
    );
}

function TextFace({ p, index }: { p: BookProject; index: number }) {
    const t = useTranslations("Book");
    const tProj = useTranslations("Projects");
    return (
        <div className="flex h-full flex-col bg-paper p-10 text-ink">
            <div className="flex items-baseline justify-between gap-4">
                <span className="font-display text-5xl leading-none text-[#c2410c]">
                    {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-right text-xs text-ink-muted">
                    {p.discipline} · {p.status} · {p.year}
                </span>
            </div>
            <h3 className="mt-5 line-clamp-3 font-display text-4xl uppercase leading-none">
                <TitleLine text={p.title} />
            </h3>
            <p className="mt-4 line-clamp-6 whitespace-pre-line text-sm leading-relaxed">{p.description}</p>
            <div className="mt-3">
                <LikesBadge count={p.likes} />
            </div>
            {p.tags.length > 0 && (
                <p className="mt-2 text-xs text-ink-muted">{p.tags.map((x) => `#${x}`).join(" ")}</p>
            )}
            {p.collab && (
                <span className="mt-3 w-fit rounded-full bg-[#7a1650] px-3 py-1 text-xs font-medium text-white">
                    {tProj("collab")}
                </span>
            )}
            <div className="min-h-0 flex-1" />
            <div className="flex items-end justify-between gap-4">
                <div className="flex h-44 items-end gap-2.5">
                    {p.images.slice(1, 5).map((img, i) => (
                        <div key={img.url} className="w-12 overflow-hidden rounded-full" style={{ height: STRIP_H[i] }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img.url} alt="" className="h-full w-full object-cover" />
                        </div>
                    ))}
                </div>
                <Link
                    href={`/p/${p.id}`}
                    className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper hover:opacity-90"
                >
                    {t("open")} →
                </Link>
            </div>
            <p className="mt-4 text-right text-xs text-ink-muted">{2 * index + 2}</p>
        </div>
    );
}

function MobileFace({ p, index }: { p: BookProject; index: number }) {
    const t = useTranslations("Book");
    const cover = p.images[0];
    return (
        <div className="flex h-full flex-col rounded-md bg-paper p-5 text-ink shadow-md">
            <div className="min-h-0 flex-1 overflow-hidden rounded-md bg-[#f1dce6]">
                {cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover.url} alt={cover.alt} className="h-full w-full object-cover" />
                )}
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-3">
                <span className="font-display text-3xl leading-none text-[#c2410c]">
                    {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-xs text-ink-muted">
                    {p.discipline} · {p.year}
                </span>
            </div>
            <h3 className="mt-1 line-clamp-2 font-display text-2xl uppercase leading-tight">
                <TitleLine text={p.title} />
            </h3>
            <div className="mt-3 flex items-center justify-between gap-3">
                <Link
                    href={`/p/${p.id}`}
                    className="rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper hover:opacity-90"
                >
                    {t("open")} →
                </Link>
                <LikesBadge count={p.likes} />
            </div>
        </div>
    );
}

function EndFace({ name }: { name: string }) {
    const t = useTranslations("Book");
    return (
        <div className="flex h-full flex-col items-center justify-center bg-paper p-10 text-center text-ink">
            <p className="font-script text-5xl text-[#7a1650]">{t("end")}</p>
            <p className="mt-2 text-sm text-ink-muted">{name}</p>
        </div>
    );
}

function ThanksFace() {
    const t = useTranslations("Book");
    return (
        <div className="flex h-full items-center justify-center bg-paper p-10 text-center font-script text-4xl text-[#7a1650]">
            {t("thanks")}
        </div>
    );
}

const circleBtn =
    "inline-flex h-12 w-12 items-center justify-center rounded-full border border-muted/60 bg-surface text-fg transition hover:border-accent disabled:opacity-40";

export default function BookViewer({
    projects,
    grid,
    ownerName,
}: {
    projects: BookProject[];
    grid: ReactNode;
    ownerName: string;
}) {
    const t = useTranslations("Book");
    const [mode, setMode] = useState<"book" | "grid">("book");
    const [cur, setCur] = useState(0);
    const [last, setLast] = useState(-1);
    const n = projects.length;

    function next() {
        if (cur >= n) return;
        setLast(cur);
        setCur(cur + 1);
    }
    function prev() {
        if (cur <= 0) return;
        setLast(cur - 1);
        setCur(cur - 1);
    }

    const zFor = (k: number) => (k === last ? 100 : k < cur ? k + 1 : n - k);
    const desktopLabel =
        cur >= n ? t("end") : t("pages", { from: 2 * cur + 1, to: 2 * cur + 2, total: 2 * n });
    const mobileLabel = cur >= n ? t("end") : `${cur + 1} / ${n}`;

    return (
        <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-4xl uppercase tracking-tight">{t("title")}</h2>
                <div
                    role="group"
                    aria-label={t("view")}
                    className="flex gap-1 rounded-full border border-line bg-surface p-1 text-sm font-medium"
                >
                    {(["book", "grid"] as const).map((m) => (
                        <button
                            key={m}
                            type="button"
                            aria-pressed={mode === m}
                            onClick={() => setMode(m)}
                            className={`rounded-full px-4 py-2 transition ${mode === m ? "bg-brand text-brand-fg" : "text-fg hover:text-accent"
                                }`}
                        >
                            {m === "book" ? t("modeBook") : t("modeGrid")}
                        </button>
                    ))}
                </div>
            </div>

            {mode === "grid" ? (
                grid
            ) : (
                <>
                    {/* Escritorio: libro de dos páginas */}
                    <div className="hidden lg:block">
                        <div
                            className="relative mx-auto aspect-[1000/620] w-full max-w-[920px] rounded-md shadow-[0_28px_50px_-12px_rgba(40,20,30,0.35)]"
                            style={{ perspective: "2600px" }}
                        >
                            <div className="absolute left-0 top-0 h-full w-1/2" inert={cur !== 0}>
                                <ArtFace p={projects[0]} page={1} />
                            </div>
                            <div className="absolute right-0 top-0 h-full w-1/2" inert={cur !== n}>
                                <EndFace name={ownerName} />
                            </div>

                            {projects.map((p, k) => {
                                const flipped = k < cur;
                                const nextProject = projects[k + 1];
                                return (
                                    <div
                                        key={p.id}
                                        className="book-leaf absolute left-1/2 top-0 h-full w-1/2"
                                        style={{
                                            transformOrigin: "left center",
                                            transformStyle: "preserve-3d",
                                            transition: `transform .9s ${EASE}`,
                                            zIndex: zFor(k),
                                            transform: `rotateY(${flipped ? -180 : 0}deg)`,
                                        }}
                                    >
                                        <div className="absolute inset-0" style={hidden} inert={k !== cur}>
                                            <TextFace p={p} index={k} />
                                        </div>
                                        <div
                                            className="absolute inset-0"
                                            style={{ ...hidden, transform: "rotateY(180deg)" }}
                                            inert={k !== cur - 1}
                                        >
                                            {nextProject ? (
                                                <ArtFace p={nextProject} page={2 * k + 3} />
                                            ) : (
                                                <ThanksFace />
                                            )}
                                        </div>
                                    </div>
                                );
                            })}

                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute left-1/2 top-0 z-[300] h-full w-16 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/15 to-transparent"
                            />
                        </div>
                    </div>

                    {/* Móvil y tablet: una página por pantalla */}
                    <div className="lg:hidden">
                        <div
                            className="relative mx-auto aspect-[330/430] w-full max-w-xs"
                            style={{ perspective: "1400px" }}
                        >
                            <div className="absolute inset-0" inert={cur !== n}>
                                <EndFace name={ownerName} />
                            </div>
                            {projects.map((p, k) => (
                                <div
                                    key={p.id}
                                    className="book-leaf absolute inset-0"
                                    inert={k !== cur}
                                    style={{
                                        transformOrigin: "left center",
                                        transition: `transform .8s ${EASE}`,
                                        zIndex: zFor(k),
                                        transform: `rotateY(${k < cur ? -160 : 0}deg)`,
                                        ...hidden,
                                    }}
                                >
                                    <MobileFace p={p} index={k} />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-8 flex items-center justify-center gap-6">
                        <button type="button" onClick={prev} disabled={cur <= 0} aria-label={t("prev")} className={circleBtn}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M15 18l-6-6 6-6" />
                            </svg>
                        </button>
                        <span aria-live="polite" className="min-w-28 text-center text-sm font-medium text-muted">
                            <span className="hidden lg:inline">{desktopLabel}</span>
                            <span className="lg:hidden">{mobileLabel}</span>
                        </span>
                        <button type="button" onClick={next} disabled={cur >= n} aria-label={t("next")} className={circleBtn}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M9 18l6-6-6-6" />
                            </svg>
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}