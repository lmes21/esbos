"use client";

import { useTranslations } from "next-intl";
import { deleteComment } from "@/lib/comments/actions";

export default function DeleteCommentButton({ commentId }: { commentId: string }) {
    const t = useTranslations("Comments");

    return (
        <form
            action={deleteComment}
            onSubmit={(e) => {
                if (!window.confirm(t("confirmDelete"))) e.preventDefault();
            }}
        >
            <input type="hidden" name="commentId" value={commentId} />
            <button type="submit" className="text-xs text-red-700 underline dark:text-red-300">
                {t("delete")}
            </button>
        </form>
    );
}