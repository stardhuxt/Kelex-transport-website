/**
 * "Our numbers" on the homepage mixes things Kelex has actually done (an
 * achievement, with a real count) and things it is working towards (a goal,
 * no count yet). This splits a flat list into the two groups so the section
 * can show achievements as solid coloured number cards and goals as a plain
 * numbered list, exactly like the style kit's impact section.
 */
export type MetricRow = {
  id: string;
  label: string;
  /** Null means this is a goal, not yet a measured result */
  value: number | null;
  unit?: string;
  period?: string;
  position: number;
};

export function splitMetrics(metrics: MetricRow[]) {
  const sorted = [...metrics].sort((a, b) => a.position - b.position);
  return {
    achievements: sorted.filter((m) => m.value !== null),
    goals: sorted.filter((m) => m.value === null),
  };
}

export function valueText(m: MetricRow): string {
  if (m.value === null) return "";
  const n = m.value >= 1000 ? `${(m.value / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })}k` : String(m.value);
  return m.unit ? `${n}${m.unit}` : n;
}

export function periodText(m: MetricRow): string {
  return m.period ?? "since we started";
}
