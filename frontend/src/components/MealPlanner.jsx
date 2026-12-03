import { Trash2 } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export default function MealPlanner({ slots, onRemoveSlot }) {
  return (
    <div className="card" style={{ overflowX: 'auto' }}>
      <h3 style={{ marginBottom: '0.75rem' }}>Weekly Meal Plan</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720, fontSize: '0.86rem' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid var(--border)' }}>Meal</th>
            {DAYS.map((day) => (
              <th key={day} style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid var(--border)' }}>
                {day.slice(0, 3)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MEALS.map((mealType) => (
            <tr key={mealType}>
              <td style={{ padding: '0.55rem 0.5rem', fontWeight: 600, borderBottom: '1px solid var(--border)' }}>
                {mealType}
              </td>
              {DAYS.map((day) => {
                const slot = slots.find((s) => s.day === day && s.mealType === mealType);
                return (
                  <td
                    key={`${day}-${mealType}`}
                    style={{
                      padding: '0.5rem',
                      borderBottom: '1px solid var(--border)',
                      verticalAlign: 'top',
                    }}
                  >
                    {slot && slot.recipe ? (
                      <div
                        style={{
                          background: 'var(--surface-alt)',
                          borderRadius: 8,
                          padding: '0.4rem 0.5rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 4,
                        }}
                      >
                        <span style={{ fontWeight: 600, fontSize: '0.8rem' }}>{slot.recipe.title}</span>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="muted" style={{ fontSize: '0.74rem' }}>
                            {slot.recipe.calories} kcal
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveSlot(slot._id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}
                            title="Remove from plan"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span className="muted" style={{ fontSize: '0.78rem' }}>
                        —
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
