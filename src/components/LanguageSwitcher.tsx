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
        <div role="group" aria-label={t("label")} className="flex gap-2">
            {routing.locales.map((l) => (
                <button
                    key={l}
                    type="button"
                    onClick={() => router.replace(pathname, { locale: l })}
                    aria-pressed={l === locale}
                    className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${l === locale
                            ? "border-neutral-900 bg-neutral-900 text-white"
                            : "border-neutral-300 hover:border-neutral-900"
                        }`}
                >
                    {t(l)}
                </button>
            ))}
        </div>
    );
}