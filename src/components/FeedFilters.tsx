import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { DISCIPLINES } from "@/lib/disciplines";
import {
  buildFeedQuery,
  type FeedFilters as Filters,
} from "@/lib/validation/feed";

const chip =
  "inline-flex min-h-10 items-center rounded-full px-5 text-sm font-medium transition";
const chipSm =
  "inline-flex min-h-9 items-center rounded-full px-4 text-xs font-medium transition";
const on = "bg-brand-grad text-brand-fg";
const off = "border border-line bg-surface text-fg hover:border-accent";
const tab =
  "inline-flex min-h-9 items-center rounded-full px-5 text-sm font-medium transition";

export default function FeedFilters({
  filters,
  loggedIn,
}: {
  filters: Filters;
  loggedIn: boolean;
}) {
  const t = useTranslations("Feed");
  const tProj = useTranslations("Projects");
  const tDisc = useTranslations("Disciplines");

  const href = (patch: Partial<Filters>) =>
    ({
      pathname: "/feed",
      query: buildFeedQuery({ ...filters, ...patch }, 1),
    }) as const;
  const hasFilters = Boolean(
    filters.discipline || filters.status || filters.tag || filters.collab,
  );
  const following = filters.scope === "following";

  return (
    <div className="space-y-4">
      {loggedIn && (
        <nav
          aria-label={t("tabs")}
          className="inline-flex rounded-full border border-line bg-surface p-1"
        >
          <Link
            href={href({ scope: undefined })}
            aria-current={!following ? "true" : undefined}
            className={`${tab} ${!following ? on : "text-muted hover:text-fg"}`}
          >
            {t("tabAll")}
          </Link>
          <Link
            href={href({ scope: "following" })}
            aria-current={following ? "true" : undefined}
            className={`${tab} ${following ? on : "text-muted hover:text-fg"}`}
          >
            {t("tabFollowing")}
          </Link>
        </nav>
      )}

      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <nav aria-label={t("discipline")} className="flex flex-wrap gap-2">
          <Link
            href={href({ discipline: undefined })}
            aria-current={!filters.discipline ? "true" : undefined}
            className={`${chip} ${!filters.discipline ? on : off}`}
          >
            {t("allDisciplines")}
          </Link>
          {DISCIPLINES.map((d) => (
            <Link
              key={d}
              href={href({ discipline: d })}
              aria-current={filters.discipline === d ? "true" : undefined}
              className={`${chip} ${filters.discipline === d ? on : off}`}
            >
              {tDisc(d)}
            </Link>
          ))}
        </nav>

        <Link
          href={href({ collab: filters.collab ? undefined : "1" })}
          aria-current={filters.collab ? "true" : undefined}
          className={`${chip} gap-2 ${filters.collab ? on : off}`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${filters.collab ? "bg-brand-fg" : "bg-num"}`}
          />
          {tProj("collab")}
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <div
          role="group"
          aria-label={t("status")}
          className="flex flex-wrap items-center gap-2"
        >
          <span className="text-muted">{t("status")}:</span>
          <Link
            href={href({ status: undefined })}
            aria-current={!filters.status ? "true" : undefined}
            className={`${chipSm} ${!filters.status ? on : off}`}
          >
            {t("allStatuses")}
          </Link>
          <Link
            href={href({ status: "in_progress" })}
            aria-current={filters.status === "in_progress" ? "true" : undefined}
            className={`${chipSm} ${filters.status === "in_progress" ? on : off}`}
          >
            {tProj("statusInProgress")}
          </Link>
          <Link
            href={href({ status: "finished" })}
            aria-current={filters.status === "finished" ? "true" : undefined}
            className={`${chipSm} ${filters.status === "finished" ? on : off}`}
          >
            {tProj("statusFinished")}
          </Link>
        </div>

        <form method="get" className="flex items-center gap-2">
          {following && <input type="hidden" name="scope" value="following" />}
          {filters.discipline && (
            <input type="hidden" name="discipline" value={filters.discipline} />
          )}
          {filters.status && (
            <input type="hidden" name="status" value={filters.status} />
          )}
          {filters.collab && <input type="hidden" name="collab" value="1" />}
          <label htmlFor="tag" className="sr-only">
            {t("tag")}
          </label>
          <input
            id="tag"
            name="tag"
            maxLength={30}
            defaultValue={filters.tag ?? ""}
            placeholder={t("tagPlaceholder")}
            className="min-h-9 w-44 rounded-full border border-line bg-surface px-4 text-xs text-fg outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
          />
          <button type="submit" className={`${chipSm} ${off}`}>
            {t("apply")}
          </button>
        </form>

        {filters.tag && (
          <Link
            href={href({ tag: undefined })}
            aria-label={t("removeTag", { tag: filters.tag })}
            className={`${chipSm} gap-2 bg-tag text-tag-fg`}
          >
            #{filters.tag}
            <span aria-hidden="true">✕</span>
          </Link>
        )}

        {hasFilters && (
          <Link
            href={href({
              discipline: undefined,
              status: undefined,
              tag: undefined,
              collab: undefined,
            })}
            className="inline-flex min-h-9 items-center font-medium text-accent underline"
          >
            {t("clear")}
          </Link>
        )}
      </div>
    </div>
  );
}