import { useTranslations } from "next-intl";
import Skeleton from "@/components/Skeleton";

export default function FeedLoading() {
  const t = useTranslations("States");
  return (
    <main
      aria-busy="true"
      className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-8"
    >
      <p role="status" className="sr-only">
        {t("loading")}
      </p>
      <Skeleton className="h-14 w-72" />
      <div className="flex flex-wrap gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-24 rounded-full" />
        ))}
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[4/5] w-full rounded-3xl" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </main>
  );
}
