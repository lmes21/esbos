"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

export type GalleryImage = { url: string; alt: string };

export default function ProjectGallery({ images }: { images: GalleryImage[] }) {
    const t = useTranslations("Gallery");
    const [index, setIndex] = useState(0);

    if (images.length === 0) return <div className="aspect-[4/3] w-full rounded-3xl bg-tag" />;
    const current = images[index];

    return (
        <div className="space-y-3">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-tag">
                <Image
                    key={current.url}
                    src={current.url}
                    alt={current.alt}
                    fill
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    priority
                    className="object-contain"
                />
            </div>

            {images.length > 1 && (
                <ul className="flex gap-3 overflow-x-auto p-1">
                    {images.map((img, k) => (
                        <li key={img.url} className="shrink-0">
                            <button
                                type="button"
                                onClick={() => setIndex(k)}
                                aria-label={t("view", { n: k + 1, total: images.length })}
                                aria-current={k === index ? "true" : undefined}
                                className={`relative block h-16 w-24 overflow-hidden rounded-xl bg-tag transition ${k === index
                                        ? "ring-2 ring-accent ring-offset-2 ring-offset-page"
                                        : "opacity-80 hover:opacity-100"
                                    }`}
                            >
                                <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}