
function StatsCard({ label, value, description }) {
  return (
    <div className="stats-card">
      <p className="stats-label">{label}</p>
      <h2>{value}</h2>
      <span className="stats-description">{description}</span>
    </div>
  );
}

export default StatsCard;
