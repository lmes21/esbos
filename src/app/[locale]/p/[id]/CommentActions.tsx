"use client";

import {
  useActionState,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import { inputClass } from "@/components/ui";
import { addComment, type CommentState } from "@/lib/comments/actions";

const send =
  "inline-flex min-h-10 items-center rounded-full bg-brand-grad px-5 text-sm font-semibold text-brand-fg transition hover:opacity-90 disabled:opacity-60";

export default function CommentActions({
  projectId,
  parentId,
  prefill,
  canReply,
  children,
}: {
  projectId: string;
  parentId: string;
  prefill: string;
  canReply: boolean;
  children: ReactNode;
}) {
  const t = useTranslations("Comments");
  const id = useId();
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<CommentState, FormData>(
    addComment,
    {
      status: "idle",
    },
  );

  useEffect(() => {
    if (state.status === "success") setOpen(false);
  }, [state]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {children}
        {canReply && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="inline-flex min-h-9 items-center text-sm font-medium text-muted hover:text-accent"
          >
            {t("reply")}
          </button>
        )}
      </div>

      {open && (
        <form action={formAction} className="space-y-2 pt-1">
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="parentId" value={parentId} />
          <label htmlFor={id} className="sr-only">
            {t("replyLabel")}
          </label>
          <textarea
            id={id}
            name="body"
            required
            maxLength={1000}
            rows={3}
            autoFocus
            defaultValue={
              state.status === "error" ? (state.body ?? "") : prefill
            }
            placeholder={t("replyPlaceholder")}
            className={inputClass}
          />
          {state.status === "error" && (
            <p role="alert" className="text-sm font-medium text-accent">
              {state.error === "rateLimit"
                ? t("replyRateLimit")
                : t("replyError")}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={pending} className={send}>
              {t("replySend")}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-10 items-center px-3 text-sm font-medium underline"
            >
              {t("replyCancel")}
            </button>
          </div>
        </form>
      )}
    </>
  );
}