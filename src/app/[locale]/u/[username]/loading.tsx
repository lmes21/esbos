import { useTranslations } from "next-intl";
import Skeleton from "@/components/Skeleton";

export default function ProfileLoading() {
  const t = useTranslations("States");
  return (
    <main aria-busy="true" className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <p role="status" className="sr-only">
        {t("loading")}
      </p>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-6">
        <Skeleton className="h-28 w-28 rounded-full" />
        <div className="min-w-0 flex-1 space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-16 w-72" />
          <Skeleton className="h-8 w-48 rounded-full" />
        </div>
        <Skeleton className="h-16 w-72" />
      </div>
      <Skeleton className="mt-10 aspect-[16/10] w-full rounded-3xl" />
    </main>
  );
}