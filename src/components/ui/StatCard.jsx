const StatCard = ({ icon: Icon, label, value, sub, accent = "text-primary" }) => (
  <div className="card bg-base-100 card-shadow border border-base-200">
    <div className="card-body p-5 gap-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-1">
            {label}
          </p>
          <p className={`text-3xl font-bold ${accent}`}>{value}</p>
          {sub && <p className="text-xs text-base-content/40 mt-1">{sub}</p>}
        </div>
        <div className={`p-3 rounded-xl bg-base-200 ${accent}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  </div>
);

export default StatCard;
