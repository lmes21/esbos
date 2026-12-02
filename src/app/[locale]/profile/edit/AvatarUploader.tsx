"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Avatar from "@/components/Avatar";
import { useRouter } from "@/i18n/navigation";
import { avatarUrl } from "@/lib/avatar";
import { resizeToWebp } from "@/lib/image";
import { setAvatar } from "@/lib/profile/actions";
import { createClient } from "@/lib/supabase/client";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

type Props = { userId: string; path: string | null; name: string };

export default function AvatarUploader({ userId, path, name }: Props) {
    const t = useTranslations("Profile");
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);
    const [current, setCurrent] = useState(path);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        setError(null);
        if (!TYPES.includes(file.type)) return setError(t("errors.fileType"));
        if (file.size > MAX_BYTES) return setError(t("errors.fileSize"));

        setBusy(true);
        try {
            const blob = await resizeToWebp(file, 512);
            const newPath = `${userId}/${Date.now()}.webp`;
            const supabase = createClient();
            const { error: uploadError } = await supabase.storage
                .from("avatars")
                .upload(newPath, blob, { contentType: "image/webp", cacheControl: "31536000" });
            if (uploadError) throw uploadError;

            const result = await setAvatar(newPath);
            if (!result.ok) throw new Error("setAvatar");

            setCurrent(newPath);
            router.refresh();
        } catch {
            setError(t("errors.generic"));
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="flex items-center gap-4">
            <Avatar url={avatarUrl(current)} name={name} size={96} />
            <div className="space-y-1">
                <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp"
                    onChange={onChange} className="hidden" aria-label={t("avatar")} />
                <button type="button" disabled={busy} onClick={() => inputRef.current?.click()}
                    className="rounded-full border border-neutral-300 px-4 py-1.5 text-sm font-medium hover:border-neutral-900 disabled:opacity-60">
                    {busy ? t("uploading") : t("avatarChange")}
                </button>
                <p className="text-xs text-neutral-500">{t("avatarHint")}</p>
                {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            </div>
        </div>
    );
}