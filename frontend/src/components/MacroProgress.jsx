export default function MacroProgress({ totals, targets }) {
  const targetCalories = targets?.targetCalories || 2000;
  const targetProtein = targets?.targetProtein || 130;
  const targetCarbs = targets?.targetCarbs || 240;
  const targetFat = targets?.targetFat || 65;

  const calPct = Math.min(100, Math.round((totals.calories / targetCalories) * 100));
  const remaining = Math.max(0, targetCalories - totals.calories);

  // SVG progress ring
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (calPct / 100) * circumference;

  const bars = [
    { label: 'Protein', current: Math.round(totals.protein), target: targetProtein, unit: 'g', color: '#15803d' },
    { label: 'Carbs', current: Math.round(totals.carbs), target: targetCarbs, unit: 'g', color: '#0ea5e9' },
    { label: 'Fats', current: Math.round(totals.fat), target: targetFat, unit: 'g', color: '#d97706' },
  ];

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: 128, height: 128, flexShrink: 0 }}>
          <svg width="128" height="128" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="#e6efe9" strokeWidth="10" />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={totals.calories > targetCalories ? '#dc2626' : '#15803d'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 64 64)"
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
            }}
          >
            <strong style={{ fontSize: '1.2rem' }}>{totals.calories}</strong>
            <span className="muted" style={{ fontSize: '0.75rem' }}>
              / {targetCalories} kcal
            </span>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h3>Daily Macro Summary</h3>
            <span className="badge">{remaining} kcal remaining</span>
          </div>

          {bars.map((b) => {
            const pct = Math.min(100, Math.round((b.current / b.target) * 100));
            return (
              <div key={b.label} style={{ marginBottom: '0.65rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 4 }}>
                  <span style={{ fontWeight: 600 }}>{b.label}</span>
                  <span className="muted">
                    {b.current}
                    {b.unit} / {b.target}
                    {b.unit} ({pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: b.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
