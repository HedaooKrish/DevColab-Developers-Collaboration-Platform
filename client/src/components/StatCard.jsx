const StatCard = ({ label, value, helper }) => (
  <article className="stat-card">
    <span className="stat-label">{label}</span>
    <strong className="stat-value">{value}</strong>
    <span className="muted small-text">{helper}</span>
  </article>
);

export default StatCard;
