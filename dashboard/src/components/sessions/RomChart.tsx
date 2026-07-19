import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SessionPublic } from "@/types/api";

type Props = {
  sessions: SessionPublic[];
  title: string;
};

export function RomChart({ sessions, title }: Props) {
  const data = [...sessions]
    .sort((a, b) => new Date(a.started_at).getTime() - new Date(b.started_at).getTime())
    .map((s) => ({
      date: new Date(s.started_at).toLocaleDateString(),
      maxRom: s.max_angle_deg,
      minRom: s.min_angle_deg,
      exercise: s.exercise_code,
    }));

  if (data.length === 0) {
    return null;
  }

  return (
    <section aria-label={title} className="rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] p-4">
      <h2 className="mb-4 font-[family-name:var(--font-display)] text-base font-semibold">{title}</h2>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid stroke="#d7e0e5" strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis
              domain={[0, 180]}
              tick={{ fontSize: 12 }}
              label={{ value: "°", angle: -90, position: "insideLeft" }}
            />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="maxRom" name="Max ROM" stroke="#0d6e6e" strokeWidth={2} dot />
            <Line type="monotone" dataKey="minRom" name="Min ROM" stroke="#5b6b75" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
