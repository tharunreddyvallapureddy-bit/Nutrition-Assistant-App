import { useEffect, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { apiRequest } from '../api/client';

const CATEGORIES = ['All', 'Indian', 'Global', 'Grain', 'Protein', 'Dairy', 'Fruit', 'Vegetable', 'Snack'];

export default function FoodSearch({ onLogFood, selectedMealType, onMealTypeChange }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [foods, setFoods] = useState([]);
  const [servingsMap, setServingsMap] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);

      apiRequest(`/foods?${params.toString()}`)
        .then((data) => setFoods(data.foods || []))
        .catch(() => setFoods([]))
        .finally(() => setLoading(false));
    }, 200);

    return () => clearTimeout(timer);
  }, [search, category]);

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
        <h3>Food Explorer &amp; Quick Log</h3>
        <div style={{ width: 150 }}>
          <select value={selectedMealType} onChange={(e) => onMealTypeChange(e.target.value)} aria-label="Meal category">
            <option value="Breakfast">Breakfast</option>
            <option value="Lunch">Lunch</option>
            <option value="Dinner">Dinner</option>
            <option value="Snacks">Snacks</option>
          </select>
        </div>
      </div>

      <div className="row" style={{ marginBottom: '0.75rem' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--muted)' }} />
          <input
            type="text"
            placeholder="Search Indian & global foods (e.g. Idli, Dal, Salmon)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '2.1rem' }}
          />
        </div>
        <div style={{ width: 150 }}>
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Food category filter">
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="muted">Searching food database...</p>
      ) : foods.length === 0 ? (
        <p className="muted">No matching foods found. Try another search term.</p>
      ) : (
        <div style={{ maxHeight: 340, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          {foods.map((food) => {
            const servings = servingsMap[food._id] ?? 1;
            return (
              <div
                key={food._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.65rem 0.75rem',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <strong>{food.name}</strong>
                    <span className="badge">{food.category}</span>
                  </div>
                  <div className="muted" style={{ fontSize: '0.82rem' }}>
                    {food.servingSize} · <strong>{food.calories} kcal</strong> · P {food.protein}g · C {food.carbs}g · F {food.fat}g
                  </div>
                </div>

                <div className="row">
                  <input
                    type="number"
                    min="0.25"
                    step="0.25"
                    value={servings}
                    onChange={(e) => setServingsMap((prev) => ({ ...prev, [food._id]: Number(e.target.value) || 1 }))}
                    style={{ width: 72 }}
                    aria-label={`Servings for ${food.name}`}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onLogFood(food, servings)}
                  >
                    <Plus size={14} /> Log
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
