import { useTranslations } from "next-intl";
import Skeleton from "@/components/Skeleton";

export default function ProjectLoading() {
  const t = useTranslations("States");
  return (
    <main aria-busy="true" className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
      <p role="status" className="sr-only">
        {t("loading")}
      </p>
      <Skeleton className="mb-6 h-5 w-48" />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
        <div className="space-y-5">
          <Skeleton className="h-8 w-40 rounded-full" />
          <Skeleton className="h-14 w-full" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 rounded-full" />
            <Skeleton className="h-10 w-40" />
          </div>
          <Skeleton className="h-24 w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-20 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
            <Skeleton className="h-8 w-16 rounded-full" />
          </div>
          <Skeleton className="h-11 w-full rounded-full" />
        </div>
      </div>
    </main>
  );
}