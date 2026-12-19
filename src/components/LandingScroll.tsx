"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { pillGhost, pillPrimary } from "@/components/ui";

export type LandingProject = { id: string; title: string; url: string };

const N = 12;
const DY = [-30, 50, -70, 20, -10, 60, -50, 30, -20, 40, -60, 10];
const DX = [0, 70, 140, 30, 110, 20, 90, 0, 60, 130, 40, 100];
const TOTAL = 2880;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);

function HeroText({ loggedIn }: { loggedIn: boolean }) {
    const t = useTranslations("Landing");
    return (
        <>
            <span className="inline-block rounded-full bg-tag px-4 py-2 text-xs font-semibold text-tag-fg">
                {t("badge")}
            </span>
            <h1 className="mt-5 font-display text-[clamp(2.6rem,7vw,4.75rem)] uppercase leading-none">
                {t("titleStart")}{" "}
                <span className="font-script text-[1.2em] normal-case leading-[0.8] text-accent">
                    {t("titleScript")}
                </span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted">{t("subtitle")}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href={loggedIn ? "/projects/new" : "/signup"} className={pillPrimary}>
                    {loggedIn ? t("uploadProject") : t("createBook")}
                </Link>
                <Link href="/feed" className={pillGhost}>
                    {t("explore")}
                </Link>
            </div>
        </>
    );
}

function FinalText({ loggedIn }: { loggedIn: boolean }) {
    const t = useTranslations("Landing");
    return (
        <div className="px-6 text-center text-white">
            <h2 className="font-display text-[clamp(3rem,10vw,8.25rem)] uppercase leading-[0.98]">
                {t("finalStart")}{" "}
                <span className="font-script text-[1.15em] normal-case">{t("finalScript")}</span>
            </h2>
            <p className="mt-4 text-lg sm:text-xl">{t("finalText")}</p>
            <Link
                href={loggedIn ? "/projects/new" : "/signup"}
                className="mt-8 inline-block rounded-full bg-white px-9 py-4 text-base font-semibold text-[#7a1650] hover:opacity-90"
            >
                {loggedIn ? t("uploadProject") : t("createBook")}
            </Link>
        </div>
    );
}

function StaticLanding({
    projects,
    loggedIn,
    className,
}: {
    projects: LandingProject[];
    loggedIn: boolean;
    className: string;
}) {
    return (
        <div className={className}>
            <section className="mx-auto max-w-3xl px-4 py-16 text-center">
                <HeroText loggedIn={loggedIn} />
            </section>
            {projects.length > 0 && (
                <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-16 sm:grid-cols-2 lg:grid-cols-4">
                    {projects.slice(0, 8).map((p) => (
                        <Link key={p.id} href={`/p/${p.id}`} className="block">
                            <Image
                                src={p.url}
                                alt=""
                                width={600}
                                height={750}
                                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                                loading="lazy"
                                className="aspect-[4/5] w-full rounded-3xl object-cover"
                            />
                            <p className="mt-2 text-sm font-semibold">{p.title}</p>
                        </Link>
                    ))}
                </section>
            )}
            <section className="bg-gradient-to-br from-[#7a1650] to-[#e2551d] py-20">
                <FinalText loggedIn={loggedIn} />
            </section>
        </div>
    );
}

export default function LandingScroll({
    projects,
    loggedIn,
}: {
    projects: LandingProject[];
    loggedIn: boolean;
}) {
    const t = useTranslations("Landing");
    const wrapRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);
    const heroRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const ctaRef = useRef<HTMLDivElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
    const empty = projects.length === 0;

    useEffect(() => {
        const wrap = wrapRef.current;
        if (!wrap) return;
        let raf = 0;

        function frame() {
            raf = 0;
            if (!wrap) return;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const top = wrap.getBoundingClientRect().top;
            const max = Math.max(1, wrap.offsetHeight - vh);
            const p = clamp(-top / max, 0, 1);
            const S = p * TOTAL;
            const mobile = vw < 768;
            const kx = clamp(vw / 1280, 0.65, 1.5);
            const q = ease(clamp((S - 2350) / 600, 0, 1));
            const reveal = mobile ? clamp((S - 200) / 400, 0, 1) : 1;

            // Centra el contenido en la parte visible mientras la cabecera aún se ve
            if (innerRef.current) {
                innerRef.current.style.transform = `translateY(${-Math.max(0, top) / 2}px)`;
            }

            cardRefs.current.forEach((el, i) => {
                if (!el) return;
                const side = i % 2 === 0 ? -1 : 1;
                const z = S * 1.2 - i * 300 + 300;
                const op =
                    clamp((z + 3000) / 1000, 0, 1) * clamp(1 - (z - 150) / 450, 0, 1) * (1 - q) * reveal;
                const x = mobile ? side * (vw * 0.27 + DX[i] * 0.3) : side * (400 + DX[i]) * kx;
                const y = mobile ? DY[i] * 0.7 : DY[i];
                el.style.opacity = String(op);
                el.style.pointerEvents = op > 0.5 ? "auto" : "none";
                el.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${side * -32}deg)`;
            });

            const heroOp = mobile ? clamp(1 - S / 450, 0, 1) : clamp(1 - (S - 2000) / 300, 0, 1);
            if (heroRef.current) {
                heroRef.current.style.opacity = String(heroOp);
                heroRef.current.inert = heroOp < 0.05;
            }
            if (overlayRef.current) {
                const o = overlayRef.current.style;
                o.opacity = String(clamp((S - 2250) / 150, 0, 1));
                o.pointerEvents = q > 0.9 ? "auto" : "none";
                o.left = `${37.5 * (1 - q)}%`;
                o.top = `${34 * (1 - q)}%`;
                o.width = `${25 + 75 * q}%`;
                o.height = `${32 + 68 * q}%`;
                o.borderRadius = `${28 * (1 - q)}px`;
            }
            if (ctaRef.current) {
                ctaRef.current.style.opacity = String(clamp((q - 0.7) / 0.3, 0, 1));
                ctaRef.current.inert = q < 0.9;
            }
            if (barRef.current) barRef.current.style.width = `${p * 100}%`;
        }

        function schedule() {
            if (!raf) raf = requestAnimationFrame(frame);
        }
        frame();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            if (raf) cancelAnimationFrame(raf);
        };
    }, [empty]);

    if (empty) return <StaticLanding projects={projects} loggedIn={loggedIn} className="" />;

    return (
        <>
            <StaticLanding projects={projects} loggedIn={loggedIn} className="hidden motion-reduce:block" />

            <div ref={wrapRef} className="relative h-[420svh] motion-reduce:hidden">
                <div className="sticky top-0 h-svh overflow-hidden">
                    <div ref={innerRef} className="absolute inset-0">
                        {/* Pasillo 3D (decorativo) */}
                        <div aria-hidden="true" className="absolute inset-0" style={{ perspective: "1000px" }}>
                            {Array.from({ length: N }, (_, i) => {
                                const p = projects[i % projects.length];
                                return (
                                  <div
                                    key={i}
                                    ref={(el) => {
                                      cardRefs.current[i] = el;
                                    }}
                                    className="absolute left-1/2 top-1/2 -ml-[75px] -mt-[98px] w-[150px] opacity-0 md:-ml-[115px] md:-mt-[150px] md:w-[230px]"
                                  >
                                    <Link
                                      href={`/p/${p.id}`}
                                      tabIndex={-1}
                                      className="block"
                                    >
                                      <Image
                                        src={p.url}
                                        alt=""
                                        loading={i < 4 ? "eager" : "lazy"}
                                        fetchPriority={i < 2 ? "high" : "auto"}
                                        height={600}
                                        sizes="(min-width: 768px) 230px, 150px"
                                        loading="lazy"
                                        className="h-[195px] w-full rounded-2xl object-cover shadow-lg md:h-[300px]"
                                      />
                                      <p className="mt-2 truncate px-0.5 text-xs font-semibold text-fg md:text-sm">
                                        {p.title}
                                      </p>
                                    </Link>
                                  </div>
                                );
                            })}
                        </div>

                        {/* Texto principal con fondo sólido para que se lea */}
                        <div
                            ref={heroRef}
                            className="absolute left-1/2 top-1/2 z-[5] w-[min(600px,92vw)] -translate-x-1/2 -translate-y-1/2 text-center"
                        >
                            <div
                                aria-hidden="true"
                                className="absolute -inset-12 -z-10 hidden rounded-[60px] bg-page blur-2xl md:block"
                            />
                            <HeroText loggedIn={loggedIn} />
                            <p aria-hidden="true" className="mt-5 text-sm font-semibold text-accent">
                                {t("scroll")} ↓
                            </p>
                        </div>
                    </div>

                    {/* Marco final que se expande */}
                    <div
                        ref={overlayRef}
                        className="absolute z-10 flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#7a1650] to-[#e2551d] opacity-0"
                        style={{ left: "37.5%", top: "34%", width: "25%", height: "32%" }}
                    >
                        <div ref={ctaRef} className="opacity-0">
                            <FinalText loggedIn={loggedIn} />
                        </div>
                    </div>

                    <div aria-hidden="true" className="absolute bottom-0 left-0 h-1 w-full bg-line">
                        <div ref={barRef} className="h-1 bg-accent" style={{ width: "0%" }} />
                    </div>
                </div>
            </div>
        </>
    );
}