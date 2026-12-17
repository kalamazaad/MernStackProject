export default function StatsBar({ stats }) {
  const cards = [
    { label: 'Total Tasks', value: stats.total, tone: 'default' },
    { label: 'To Do', value: stats.todo, tone: 'muted' },
    { label: 'In Progress', value: stats.inProgress, tone: 'accent' },
    { label: 'Completed', value: stats.done, tone: 'success' },
  ];

  return (
    <section className="kpi-grid" aria-label="Task summary statistics">
      {cards.map((card) => (
        <div key={card.label} className={`kpi-card tone-${card.tone}`}>
          <div className="kpi-label">{card.label}</div>
          <div className="kpi-value">{card.value}</div>
        </div>
      ))}
    </section>
  );
}
