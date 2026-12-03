import { useCallback, useEffect, useState } from 'react';
import { Trash2, Flame } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import MacroProgress from '../components/MacroProgress';
import FoodSearch from '../components/FoodSearch';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export default function Dashboard() {
  const { user } = useAuth();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [mealType, setMealType] = useState('Breakfast');
  const [logs, setLogs] = useState([]);
  const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
  const [weeklyTrend, setWeeklyTrend] = useState([]);

  const loadMeals = useCallback(async () => {
    try {
      const data = await apiRequest(`/meals?date=${date}`);
      setLogs(data.logs || []);
      setTotals(data.totals || { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
      setWeeklyTrend(data.weeklyTrend || []);
    } catch (err) {
      console.error(err);
    }
  }, [date]);

  useEffect(() => {
    loadMeals();
  }, [loadMeals]);

  async function handleLogFood(food, servings) {
    await apiRequest('/meals', {
      method: 'POST',
      body: JSON.stringify({
        date,
        mealType,
        foodItemId: food._id,
        servings,
      }),
    });
    loadMeals();
  }

  async function handleDeleteLog(id) {
    await apiRequest(`/meals/${id}`, { method: 'DELETE' });
    loadMeals();
  }

  const targetCal = user?.targets?.targetCalories || 2200;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="muted">Track your daily intake, macros, and 7-day consistency.</p>
        </div>
        <div style={{ width: 170 }}>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Select diary date" />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <MacroProgress totals={totals} targets={user?.targets} />

        <div className="grid-2">
          <FoodSearch
            onLogFood={handleLogFood}
            selectedMealType={mealType}
            onMealTypeChange={setMealType}
          />

          <div className="card">
            <h3 style={{ marginBottom: '0.85rem' }}>Logged Meals ({date})</h3>
            {logs.length === 0 ? (
              <p className="muted">No meals logged for this date yet. Use Food Explorer to add items.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {MEAL_TYPES.map((type) => {
                  const items = logs.filter((l) => l.mealType === type);
                  if (items.length === 0) return null;
                  return (
                    <div key={type}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
                        {type}
                      </div>
                      {items.map((item) => (
                        <div
                          key={item._id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '0.45rem 0',
                            borderBottom: '1px solid var(--border)',
                            gap: '0.5rem',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                              {item.foodName} <span className="muted">× {item.servings}</span>
                            </div>
                            <div className="muted" style={{ fontSize: '0.8rem' }}>
                              {item.calories} kcal · P {item.protein}g · C {item.carbs}g · F {item.fat}g
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleDeleteLog(item._id)}
                            title="Delete meal entry"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 7-Day Weekly Trend */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.75rem' }}>
            <Flame size={18} color="var(--amber)" />
            <h3>7-Day Calorie Trend</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.5rem', alignItems: 'end', height: 130 }}>
            {weeklyTrend.map((day) => {
              const pct = Math.min(100, Math.round((day.calories / targetCal) * 100));
              return (
                <div key={day.date} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                  <span className="muted" style={{ fontSize: '0.72rem', marginBottom: 4 }}>
                    {day.calories}
                  </span>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: 36,
                      height: `${Math.max(6, pct)}%`,
                      background: day.calories > targetCal ? 'var(--amber)' : 'var(--primary)',
                      borderRadius: '6px 6px 0 0',
                    }}
                  />
                  <span className="muted" style={{ fontSize: '0.72rem', marginTop: 4 }}>
                    {day.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
