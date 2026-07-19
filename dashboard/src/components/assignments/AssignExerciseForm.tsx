import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api-client";
import { createAssignment, fetchPoseLibrary } from "@/services/assignment-service";

type Props = {
  patientId: string;
  onAssigned?: () => void;
};

export function AssignExerciseForm({ patientId, onAssigned }: Props) {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const catalog = useQuery({ queryKey: ["exercises"], queryFn: fetchPoseLibrary });

  const [exerciseCode, setExerciseCode] = useState("");
  const [targetReps, setTargetReps] = useState(10);
  const [sessionsPerWeek, setSessionsPerWeek] = useState(3);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      createAssignment(patientId, {
        exercise_code: exerciseCode,
        target_reps: targetReps,
        sessions_per_week: sessionsPerWeek,
        notes: notes.trim() || undefined,
      }),
    onSuccess: async () => {
      setNotes("");
      setError(null);
      await queryClient.invalidateQueries({ queryKey: ["assignments", patientId] });
      await queryClient.invalidateQueries({ queryKey: ["overview"] });
      onAssigned?.();
    },
    onError: (err) => setError(getApiErrorMessage(err, t("common.error"))),
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!exerciseCode) {
      setError(t("assign.selectExercise"));
      return;
    }
    mutation.mutate();
  }

  const lang = i18n.language.startsWith("fr") ? "fr" : "en";
  const exercises = catalog.data?.exercises ?? [];

  return (
    <form
      onSubmit={onSubmit}
      className="animate-enter space-y-4 rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] p-5 shadow-sm"
    >
      <div>
        <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
          {t("assign.title")}
        </h2>
        <p className="mt-1 text-sm text-[var(--color-muted)]">{t("assign.subtitle")}</p>
      </div>

      <div>
        <Label htmlFor="exercise">{t("assign.exercise")}</Label>
        <select
          id="exercise"
          className="flex h-10 w-full rounded-md border border-[var(--color-line)] bg-white px-3 text-sm"
          value={exerciseCode}
          onChange={(e) => {
            const code = e.target.value;
            setExerciseCode(code);
            const selected = exercises.find((ex) => ex.code === code);
            if (selected) setTargetReps(selected.target_reps);
          }}
          required
        >
          <option value="">{t("assign.selectExercise")}</option>
          {exercises.map((ex) => (
            <option key={ex.code} value={ex.code}>
              {ex.name[lang] ?? ex.name.en} ({ex.code})
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="reps">{t("assign.targetReps")}</Label>
          <Input
            id="reps"
            type="number"
            min={1}
            max={100}
            value={targetReps}
            onChange={(e) => setTargetReps(Number(e.target.value))}
            required
          />
        </div>
        <div>
          <Label htmlFor="spw">{t("assign.sessionsPerWeek")}</Label>
          <Input
            id="spw"
            type="number"
            min={1}
            max={14}
            value={sessionsPerWeek}
            onChange={(e) => setSessionsPerWeek(Number(e.target.value))}
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="notes">{t("assign.notes")}</Label>
        <textarea
          id="notes"
          className="min-h-20 w-full rounded-md border border-[var(--color-line)] bg-white px-3 py-2 text-sm"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={1000}
          placeholder={t("assign.notesPlaceholder")}
        />
      </div>

      {error ? (
        <p className="text-sm text-[var(--color-danger)]" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" disabled={mutation.isPending || catalog.isLoading}>
        {mutation.isPending ? t("assign.submitting") : t("assign.submit")}
      </Button>
    </form>
  );
}
