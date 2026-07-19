import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  ACTIVE: "bg-[var(--color-brand-soft)] text-[var(--color-brand-strong)]",
  COMPLETED: "bg-emerald-50 text-[var(--color-success)]",
  CANCELLED: "bg-stone-100 text-[var(--color-muted)]",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        styles[status] ?? "bg-stone-100 text-[var(--color-muted)]",
      )}
    >
      {status}
    </span>
  );
}
