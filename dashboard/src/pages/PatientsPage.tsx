import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-client";
import { listPatients } from "@/services/patient-service";

export function PatientsPage() {
  const { t } = useTranslation();
  const query = useQuery({
    queryKey: ["patients"],
    queryFn: () => listPatients(50, 0),
  });

  if (query.isLoading) {
    return <p className="text-[var(--color-muted)]">{t("patients.loading")}</p>;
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

  const patients = query.data?.items ?? [];

  return (
    <div className="animate-enter space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
          {t("patients.title")}
        </h1>
        <p className="mt-2 text-[var(--color-muted)]">{t("patients.subtitle")}</p>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          {t("patients.count", { count: query.data?.total_count ?? 0 })}
        </p>
      </div>

      {patients.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--color-line)] bg-white/70 px-4 py-12 text-center text-[var(--color-muted)]">
          {t("patients.empty")}
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">{t("patients.name")}</th>
                <th className="px-4 py-3 font-medium">{t("patients.email")}</th>
                <th className="px-4 py-3 font-medium">{t("patients.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr
                  key={patient.id}
                  className="border-b border-[var(--color-line)] transition-colors last:border-0 hover:bg-[var(--color-surface)]/70"
                >
                  <td className="px-4 py-3.5 font-medium">{patient.full_name}</td>
                  <td className="px-4 py-3.5 text-[var(--color-muted)]">{patient.email}</td>
                  <td className="px-4 py-3.5">
                    <Link
                      to={`/patients/${patient.id}`}
                      state={{ name: patient.full_name, email: patient.email }}
                      className="inline-flex h-8 items-center rounded-md bg-[var(--color-brand)] px-3 text-xs font-medium text-white hover:bg-[var(--color-brand-strong)]"
                    >
                      {t("patients.view")}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
