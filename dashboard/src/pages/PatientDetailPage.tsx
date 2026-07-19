import { Link, useLocation, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { AssignExerciseForm } from "@/components/assignments/AssignExerciseForm";
import { RomChart } from "@/components/sessions/RomChart";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { getApiErrorMessage } from "@/lib/api-client";
import {
  listPatientAssignments,
  updateAssignmentStatus,
} from "@/services/assignment-service";
import { listPatientSessions } from "@/services/session-service";

type LocationState = {
  name?: string;
  email?: string;
};

export function PatientDetailPage() {
  const { patientId = "" } = useParams();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const state = (location.state ?? {}) as LocationState;
  const queryClient = useQueryClient();
  const lang = i18n.language.startsWith("fr") ? "fr" : "en";

  const sessionsQuery = useQuery({
    queryKey: ["sessions", patientId],
    queryFn: () => listPatientSessions(patientId, 50, 0),
    enabled: Boolean(patientId),
  });

  const assignmentsQuery = useQuery({
    queryKey: ["assignments", patientId],
    queryFn: () => listPatientAssignments(patientId),
    enabled: Boolean(patientId),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateAssignmentStatus(id, status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["assignments", patientId] });
      await queryClient.invalidateQueries({ queryKey: ["overview"] });
    },
  });

  const loading = sessionsQuery.isLoading || assignmentsQuery.isLoading;

  return (
    <div className="animate-enter space-y-8">
      <div>
        <Link
          to="/patients"
          className="text-sm font-medium text-[var(--color-brand)] hover:text-[var(--color-brand-strong)]"
        >
          {t("patientDetail.back")}
        </Link>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
          {state.name ?? patientId}
        </h1>
        {state.email ? <p className="mt-1 text-[var(--color-muted)]">{state.email}</p> : null}
      </div>

      {loading ? <p className="text-[var(--color-muted)]">{t("patientDetail.loading")}</p> : null}

      {sessionsQuery.isError || assignmentsQuery.isError ? (
        <p className="text-[var(--color-danger)]" role="alert">
          {getApiErrorMessage(
            sessionsQuery.error ?? assignmentsQuery.error,
            t("common.error"),
          )}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          {sessionsQuery.data ? (
            <RomChart sessions={sessionsQuery.data.items} title={t("patientDetail.romChart")} />
          ) : null}

          <section className="overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] shadow-sm">
            <h2 className="border-b border-[var(--color-line)] px-4 py-3 font-[family-name:var(--font-display)] font-semibold">
              {t("patientDetail.assignments")}
            </h2>
            {(assignmentsQuery.data?.items.length ?? 0) === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-[var(--color-muted)]">
                {t("patientDetail.emptyAssignments")}
              </p>
            ) : (
              <ul className="divide-y divide-[var(--color-line)]">
                {assignmentsQuery.data?.items.map((item) => (
                  <li key={item.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium">
                        {item.exercise_name?.[lang] ?? item.exercise_name?.en ?? item.exercise_code}
                      </p>
                      <p className="mt-1 text-sm text-[var(--color-muted)]">
                        {t("patientDetail.target")}: {item.target_reps} · {t("patientDetail.perWeek")}:{" "}
                        {item.sessions_per_week}
                      </p>
                      {item.notes ? (
                        <p className="mt-1 text-sm text-[var(--color-muted)]">
                          {t("patientDetail.notes")}: {item.notes}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={item.status} />
                      {item.status === "ACTIVE" ? (
                        <>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={statusMutation.isPending}
                            onClick={() =>
                              statusMutation.mutate({ id: item.id, status: "COMPLETED" })
                            }
                          >
                            {t("patientDetail.complete")}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={statusMutation.isPending}
                            onClick={() =>
                              statusMutation.mutate({ id: item.id, status: "CANCELLED" })
                            }
                          >
                            {t("patientDetail.cancel")}
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {sessionsQuery.data && sessionsQuery.data.items.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--color-line)] bg-white/70 px-4 py-8 text-center text-[var(--color-muted)]">
              {t("patientDetail.empty")}
            </p>
          ) : null}

          {sessionsQuery.data && sessionsQuery.data.items.length > 0 ? (
            <section className="overflow-x-auto rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] shadow-sm">
              <h2 className="border-b border-[var(--color-line)] px-4 py-3 font-[family-name:var(--font-display)] font-semibold">
                {t("patientDetail.sessions")}
              </h2>
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-medium">{t("patientDetail.started")}</th>
                    <th className="px-4 py-3 font-medium">{t("patientDetail.exercise")}</th>
                    <th className="px-4 py-3 font-medium">{t("patientDetail.reps")}</th>
                    <th className="px-4 py-3 font-medium">{t("patientDetail.maxRom")}</th>
                    <th className="px-4 py-3 font-medium">{t("patientDetail.minRom")}</th>
                    <th className="px-4 py-3 font-medium">{t("patientDetail.confidence")}</th>
                  </tr>
                </thead>
                <tbody>
                  {sessionsQuery.data.items.map((session) => (
                    <tr key={session.id} className="border-b border-[var(--color-line)] last:border-0">
                      <td className="px-4 py-3">{new Date(session.started_at).toLocaleString()}</td>
                      <td className="px-4 py-3">{session.exercise_code}</td>
                      <td className="px-4 py-3">{session.reps_completed}</td>
                      <td className="px-4 py-3">{session.max_angle_deg.toFixed(1)}</td>
                      <td className="px-4 py-3">{session.min_angle_deg.toFixed(1)}</td>
                      <td className="px-4 py-3">{(session.avg_confidence * 100).toFixed(0)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : null}
        </div>

        {patientId ? <AssignExerciseForm patientId={patientId} /> : null}
      </div>
    </div>
  );
}
