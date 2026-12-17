"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export default function LanguageSwitcher() {
    const t = useTranslations("LanguageSwitcher");
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();

    return (
        <div role="group" aria-label={t("label")} className="flex gap-1">
            {routing.locales.map((l) => (
                <button
                    key={l}
                    type="button"
                    lang={l}
                    aria-label={t(l)}
                    onClick={() => router.replace(pathname, { locale: l })}
                    aria-pressed={l === locale}
                    className={`rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide transition ${l === locale
                            ? "border-transparent bg-brand-grad text-brand-fg"
                            : "border-muted/60 text-fg hover:border-accent"
                        }`}
                >
                    {l}
                </button>
            ))}
        </div>
    );
}