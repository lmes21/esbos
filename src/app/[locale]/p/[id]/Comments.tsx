import { getFormatter, getTranslations } from "next-intl/server";
import Avatar from "@/components/Avatar";
import ReportButton from "@/components/ReportButton";
import { Link } from "@/i18n/navigation";
import { avatarUrl } from "@/lib/avatar";
import { createClient } from "@/lib/supabase/server";
import CommentActions from "./CommentActions";
import CommentForm from "./CommentForm";
import CommentLikeButton from "./CommentLikeButton";
import DeleteCommentButton from "./DeleteCommentButton";

type Props = {
  projectId: string;
  projectAuthorId: string;
  userId: string | null;
};

type CommentRow = {
  id: string;
  body: string;
  created_at: string;
  author_id: string;
  parent_id: string | null;
  author: {
    username: string;
    display_name: string;
    avatar_path: string | null;
  };
  comment_likes: { count: number }[];
};

export default async function Comments({
  projectId,
  projectAuthorId,
  userId,
}: Props) {
  const t = await getTranslations("Comments");
  const format = await getFormatter();

  const supabase = await createClient();
  const { data } = await supabase
    .from("comments")
    .select(
      "id, body, created_at, author_id, parent_id, author:profiles(username, display_name, avatar_path), comment_likes(count)",
    )
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });
  const rows = (data ?? []) as unknown as CommentRow[];

  const likedIds = new Set<string>();
  if (userId && rows.length > 0) {
    const { data: mine } = await supabase
      .from("comment_likes")
      .select("comment_id")
      .eq("user_id", userId)
      .in(
        "comment_id",
        rows.map((r) => r.id),
      );
    (mine ?? []).forEach((r) => likedIds.add(r.comment_id as string));
  }

  const top = rows.filter((r) => !r.parent_id);
  const repliesByParent = new Map<string, CommentRow[]>();
  rows.forEach((r) => {
    if (!r.parent_id) return;
    const list = repliesByParent.get(r.parent_id) ?? [];
    list.push(r);
    repliesByParent.set(r.parent_id, list);
  });

  const renderComment = (c: CommentRow, rootId: string, isReply: boolean) => (
    <li
      key={c.id}
      className="space-y-2 rounded-2xl border border-line bg-surface p-3"
    >
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/u/${c.author.username}`}
          className="flex items-center gap-2 text-sm font-semibold hover:text-accent"
        >
          <Avatar
            url={avatarUrl(c.author.avatar_path)}
            name={c.author.display_name}
            size={24}
          />
          {c.author.display_name}
        </Link>
        <span className="text-xs text-muted">
          {format.dateTime(new Date(c.created_at), { dateStyle: "medium" })}
        </span>
      </div>
      <p className="whitespace-pre-line break-words text-sm">{c.body}</p>

      <CommentActions
        projectId={projectId}
        parentId={rootId}
        prefill={isReply ? `@${c.author.username} ` : ""}
        canReply={!!userId}
      >
        <CommentLikeButton
          commentId={c.id}
          initialCount={c.comment_likes?.[0]?.count ?? 0}
          initialLiked={likedIds.has(c.id)}
          loggedIn={!!userId}
        />
        {userId && (userId === c.author_id || userId === projectAuthorId) && (
          <DeleteCommentButton commentId={c.id} />
        )}
        {userId && userId !== c.author_id && (
          <ReportButton targetType="comment" targetId={c.id} />
        )}
      </CommentActions>

      {!isReply && (repliesByParent.get(c.id) ?? []).length > 0 && (
        <ul className="mt-2 space-y-3 border-l-2 border-line pl-4">
          {(repliesByParent.get(c.id) ?? []).map((r) =>
            renderComment(r, c.id, true),
          )}
        </ul>
      )}
    </li>
  );

  return (
    <section aria-labelledby="comments-title" className="space-y-5">
      <h2
        id="comments-title"
        className="font-display text-2xl uppercase tracking-tight"
      >
        {t("title")}{" "}
        <span className="font-sans text-base normal-case tracking-normal text-muted">
          {t("count", { count: rows.length })}
        </span>
      </h2>

      {top.length === 0 ? (
        <p className="text-muted">{t("empty")}</p>
      ) : (
        <ul className="space-y-4">
          {top.map((c) => renderComment(c, c.id, false))}
        </ul>
      )}

      {userId ? (
        <CommentForm projectId={projectId} />
      ) : (
        <p className="text-sm">
          {t("loginToComment")}{" "}
          <Link href="/login" className="font-medium text-accent underline">
            {t("login")}
          </Link>
        </p>
      )}
    </section>
  );
}