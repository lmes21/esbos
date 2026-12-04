import { getFormatter, getTranslations } from "next-intl/server";
import Avatar from "@/components/Avatar";
import { Link } from "@/i18n/navigation";
import { avatarUrl } from "@/lib/avatar";
import { deleteComment } from "@/lib/comments/actions";
import { createClient } from "@/lib/supabase/server";
import CommentForm from "./CommentForm";
import ReportButton from "@/components/ReportButton";

type Props = { projectId: string; projectAuthorId: string; userId: string | null };

type CommentRow = {
    id: string;
    body: string;
    created_at: string;
    author_id: string;
    author: { username: string; display_name: string; avatar_path: string | null };
};

export default async function Comments({ projectId, projectAuthorId, userId }: Props) {
    const t = await getTranslations("Comments");
    const format = await getFormatter();

    const supabase = await createClient();
    const { data } = await supabase
        .from("comments")
        .select("id, body, created_at, author_id, author:profiles(username, display_name, avatar_path)")
        .eq("project_id", projectId)
        .order("created_at", { ascending: true });
    const comments = (data ?? []) as unknown as CommentRow[];

    return (
        <section aria-labelledby="comments-title" className="space-y-5">
            <h2 id="comments-title" className="text-xl font-bold">
                {t("title")}{" "}
                <span className="text-base font-normal text-neutral-500">
                    {t("count", { count: comments.length })}
                </span>
            </h2>

            {comments.length === 0 ? (
                <p className="text-neutral-500">{t("empty")}</p>
            ) : (
                <ul className="space-y-4">
                    {comments.map((c) => (
                        <li key={c.id} className="space-y-1 rounded-xl border border-neutral-200 p-3">
                            <div className="flex items-center justify-between gap-3">
                                <Link href={`/u/${c.author.username}`} className="flex items-center gap-2 text-sm font-medium hover:underline">
                                    <Avatar url={avatarUrl(c.author.avatar_path)} name={c.author.display_name} size={24} />
                                    {c.author.display_name}
                                </Link>
                                <span className="text-xs text-neutral-500">
                                    {format.dateTime(new Date(c.created_at), { dateStyle: "medium" })}
                                </span>
                            </div>
                            <p className="whitespace-pre-line break-words text-sm">{c.body}</p>
                            {userId && (userId === c.author_id || userId === projectAuthorId) && (
                                <form action={deleteComment}>
                                    <input type="hidden" name="commentId" value={c.id} />
                                    <button type="submit" className="text-xs text-red-700 underline">
                                        {t("delete")}
                                    </button>
                                </form>
                            )}
                            {userId && userId !== c.author_id && (
                                <ReportButton targetType="comment" targetId={c.id} />
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {userId ? (
                <CommentForm projectId={projectId} />
            ) : (
                <p className="text-sm">
                    {t("loginToComment")}{" "}
                    <Link href="/login" className="font-medium underline">{t("login")}</Link>
                </p>
            )}
        </section>
    );
}