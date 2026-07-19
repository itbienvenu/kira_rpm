import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-client";
import { fetchOverview } from "@/services/assignment-service";

export function OverviewPage() {
  const { t } = useTranslation();
  const query = useQuery({ queryKey: ["overview"], queryFn: fetchOverview });

  if (query.isLoading) {
    return <p className="text-[var(--color-muted)]">{t("overview.loading")}</p>;
  }

  if (query.isError) {
    return (
      <div className="space-y-3">
        <p className="text-[var(--color-danger)]" role="alert">
          {getApiErrorMessage(query.error, t("common.error"))}
        </p>
        <Button variant="secondary" onClick={() => void query.refetch()}>
          {t("common.retry")}
        </Button>
      </div>
    );
  }

  const stats = query.data!;

  return (
    <div className="animate-enter space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
          {t("overview.title")}
        </h1>
        <p className="mt-2 max-w-2xl text-[var(--color-muted)]">{t("overview.subtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="animate-enter-delay rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-sm">
          <p className="text-sm font-medium text-[var(--color-muted)]">{t("overview.patients")}</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold text-[var(--color-brand-strong)]">
            {stats.patient_count}
          </p>
        </div>
        <div className="animate-enter-delay rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] p-6 shadow-sm">
          <p className="text-sm font-medium text-[var(--color-muted)]">{t("overview.assignments")}</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold text-[var(--color-brand-strong)]">
            {stats.active_assignments}
          </p>
        </div>
      </div>

      <Link
        to="/patients"
        className="inline-flex h-11 items-center rounded-md bg-[var(--color-brand)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-brand-strong)]"
      >
        {t("overview.ctaPatients")}
      </Link>
    </div>
  );
}
