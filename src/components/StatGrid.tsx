/** Large numbers over small labels, two a row, for a `.hero-stats` panel. */
export function StatGrid({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <dl className="stat-grid">
      {stats.map((s) => (
        <div key={s.label}>
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
