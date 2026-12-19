"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  ViewTransition,
  type TouchEvent,
} from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

export type GalleryImage = { url: string; alt: string };

const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Icon({ d }: { d: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const roundBtn =
  "pointer-events-auto grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20";

export default function ProjectGallery({ images, projectId }: { images: GalleryImage[]; projectId?: string; }) {
  const t = useTranslations("Gallery");
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);

  const mainImgRef = useRef<HTMLImageElement>(null);
  const lightImgRef = useRef<HTMLImageElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const originRect = useRef<DOMRect | null>(null);
  const closing = useRef(false);
  const touchX = useRef<number | null>(null);

  const count = images.length;

  const go = useCallback(
    (dir: number) => {
      if (count > 1) setIndex((i) => (i + dir + count) % count);
    },
    [count],
  );

  // Al abrir: modal nativo, bloqueo de scroll y fundido del fondo
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    const gap = window.innerWidth - document.documentElement.clientWidth;
    const { overflow, paddingRight } = document.body.style;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${gap}px`;

    if (!reducedMotion()) {
      const fadeIn = [{ opacity: 0 }, { opacity: 1 }];
      backdropRef.current?.animate(fadeIn, {
        duration: 250,
        easing: "ease-out",
      });
      controlsRef.current?.animate(fadeIn, {
        duration: 250,
        easing: "ease-out",
      });
    }

    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [open]);

  if (count === 0) return null;
  const current = images[index];

  function openLightbox() {
    originRect.current = mainImgRef.current?.getBoundingClientRect() ?? null;
    closing.current = false;
    setOpen(true);
  }

  // La imagen grande, al cargar: crece desde la miniatura (primera vez) o se funde (al cambiar de imagen)
  function handleLightLoad() {
    const img = lightImgRef.current;
    const from = originRect.current;
    originRect.current = null;
    if (!img || reducedMotion()) return;

    if (from) {
      const to = img.getBoundingClientRect();
      const origin = "top left";
      img.animate(
        [
          {
            transformOrigin: origin,
            transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
          },
          { transformOrigin: origin, transform: "none" },
        ],
        { duration: 380, easing: EASE },
      );
    } else {
      img.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 200,
        easing: "ease-out",
      });
    }
  }

  function close() {
    if (closing.current) return;
    closing.current = true;

    const finish = () => {
      closing.current = false;
      dialogRef.current?.close();
      setOpen(false);
    };

    const img = lightImgRef.current;
    const target = mainImgRef.current?.getBoundingClientRect();
    if (!img || !target || reducedMotion()) return finish();

    const fade = { duration: 250, fill: "forwards" as const };
    const fadeOut = [{ opacity: 1 }, { opacity: 0 }];
    backdropRef.current?.animate(fadeOut, fade);
    controlsRef.current?.animate(fadeOut, fade);

    const visible = target.bottom > 0 && target.top < window.innerHeight;
    if (!visible) {
      img
        .animate(fadeOut, { duration: 200, fill: "forwards" })
        .finished.then(finish, finish);
      return;
    }

    const from = img.getBoundingClientRect();
    const origin = "top left";
    img
      .animate(
        [
          { transformOrigin: origin, transform: "none" },
          {
            transformOrigin: origin,
            transform: `translate(${target.left - from.left}px, ${target.top - from.top}px) scale(${target.width / from.width}, ${target.height / from.height})`,
          },
        ],
        {
          duration: 320,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "forwards",
        },
      )
      .finished.then(finish, finish);
  }

  function onTouchStart(e: TouchEvent) {
    touchX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e: TouchEvent) {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-center lg:justify-start">
        <button
          type="button"
          onClick={openLightbox}
          aria-label={t("zoom")}
          className="group relative inline-block max-w-full cursor-zoom-in rounded-3xl"
        >
          <ViewTransition
            name={projectId ? `project-${projectId}` : undefined}
            share="auto"
            default="none"
          >
            <Image
              ref={mainImgRef}
              key={current.url}
              src={current.url}
              alt={current.alt}
              width={0}
              height={0}
              sizes="(min-width: 1024px) 60vw, 100vw"
              priority
              className="block h-auto max-h-[80vh] w-auto max-w-full rounded-3xl"
            />
          </ViewTransition>
          <span
            aria-hidden="true"
            className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-black/55 text-white transition group-hover:bg-black/75"
          >
            <Icon d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </span>
        </button>
      </div>

      {count > 1 && (
        <ul className="flex gap-3 overflow-x-auto p-1">
          {images.map((img, k) => (
            <li key={img.url} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(k)}
                aria-label={t("view", { n: k + 1, total: count })}
                aria-current={k === index ? "true" : undefined}
                className={`relative block h-16 w-24 overflow-hidden rounded-xl bg-tag transition ${
                  k === index
                    ? "ring-2 ring-accent ring-offset-2 ring-offset-page"
                    : "opacity-80 hover:opacity-100"
                }`}
              >
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <dialog
          ref={dialogRef}
          aria-label={current.alt}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden border-0 bg-transparent p-0 text-white backdrop:bg-transparent"
        >
          <div
            ref={backdropRef}
            onClick={close}
            aria-hidden="true"
            className="absolute inset-0 bg-black/90"
          />

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 pb-20 sm:p-12 sm:pb-24">
            <Image
              ref={lightImgRef}
              key={current.url}
              src={current.url}
              alt={current.alt}
              width={0}
              height={0}
              sizes="100vw"
              loading="eager"
              onLoad={handleLightLoad}
              className="pointer-events-auto h-auto max-h-full w-auto max-w-full rounded-xl"
            />
          </div>

          <div
            ref={controlsRef}
            className="pointer-events-none absolute inset-0"
          >
            <button
              type="button"
              onClick={close}
              aria-label={t("close")}
              className={`${roundBtn} absolute right-4 top-4`}
            >
              <Icon d="M6 6l12 12M18 6L6 18" />
            </button>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label={t("prev")}
                  className={`${roundBtn} absolute left-4 top-1/2 hidden -translate-y-1/2 sm:grid`}
                >
                  <Icon d="M15 5l-7 7 7 7" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label={t("next")}
                  className={`${roundBtn} absolute right-4 top-1/2 hidden -translate-y-1/2 sm:grid`}
                >
                  <Icon d="M9 5l7 7-7 7" />
                </button>
                <p
                  aria-live="polite"
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium"
                >
                  {t("counter", { n: index + 1, total: count })}
                </p>
              </>
            )}
          </div>
        </dialog>
      )}
    </div>
  );
}