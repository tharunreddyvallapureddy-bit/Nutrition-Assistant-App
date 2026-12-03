import { useCallback, useEffect, useState } from 'react';
import { Clock, Check, CalendarPlus } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import MealPlanner from '../components/MealPlanner';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function Recipes() {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [slots, setSlots] = useState([]);
  const [mealFilter, setMealFilter] = useState('All');
  const [dietaryFilter, setDietaryFilter] = useState('All');
  const [maxCalories, setMaxCalories] = useState('');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [toast, setToast] = useState('');

  const loadData = useCallback(async () => {
    const params = new URLSearchParams();
    if (mealFilter !== 'All') params.set('mealType', mealFilter);
    if (dietaryFilter !== 'All') params.set('dietary', dietaryFilter);
    if (maxCalories) params.set('maxCalories', maxCalories);
    if (user?.profile?.allergies?.length) {
      params.set('excludeAllergens', user.profile.allergies.join(','));
    }

    const [recData, planData] = await Promise.all([
      apiRequest(`/recipes?${params.toString()}`),
      apiRequest('/meal-plan'),
    ]);
    setRecipes(recData.recipes || []);
    setSlots(planData.slots || []);
  }, [mealFilter, dietaryFilter, maxCalories, user?.profile?.allergies]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  async function handleLogRecipe(recipe) {
    await apiRequest(`/recipes/${recipe._id}/log`, {
      method: 'POST',
      body: JSON.stringify({ mealType: recipe.mealType }),
    });
    showToast(`Logged "${recipe.title}" to today's diary!`);
  }

  async function handleAssignToPlan(recipe) {
    const data = await apiRequest('/meal-plan/slot', {
      method: 'POST',
      body: JSON.stringify({
        day: selectedDay,
        mealType: recipe.mealType,
        recipeId: recipe._id,
      }),
    });
    setSlots(data.slots || []);
    showToast(`Added "${recipe.title}" to ${selectedDay} (${recipe.mealType})`);
  }

  async function handleRemoveSlot(slotId) {
    const data = await apiRequest(`/meal-plan/slot/${slotId}`, { method: 'DELETE' });
    setSlots(data.slots || []);
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Recipes &amp; Weekly Meal Planner</h1>
          <p className="muted">Filter by calorie budget &amp; dietary tags, log in one click, or build your weekly plan.</p>
        </div>
        {toast && (
          <div className="badge" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }}>
            <Check size={14} style={{ marginRight: 4 }} /> {toast}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="row">
          <div style={{ width: 150 }}>
            <label>Meal Type</label>
            <select value={mealFilter} onChange={(e) => setMealFilter(e.target.value)}>
              <option value="All">All Meals</option>
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch">Lunch</option>
              <option value="Dinner">Dinner</option>
              <option value="Snacks">Snacks</option>
            </select>
          </div>
          <div style={{ width: 160 }}>
            <label>Dietary Tag</label>
            <select value={dietaryFilter} onChange={(e) => setDietaryFilter(e.target.value)}>
              <option value="All">Any</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="vegan">Vegan</option>
              <option value="gluten-free">Gluten-Free</option>
              <option value="high-protein">High-Protein</option>
            </select>
          </div>
          <div style={{ width: 150 }}>
            <label>Max Calories</label>
            <input
              type="number"
              placeholder="e.g. 450"
              value={maxCalories}
              onChange={(e) => setMaxCalories(e.target.value)}
            />
          </div>
          <div style={{ width: 160 }}>
            <label>Assign to Day</label>
            <select value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)}>
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
        {recipes.map((recipe) => (
          <div key={recipe._id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span className="badge">{recipe.mealType}</span>
                <span className="muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.8rem' }}>
                  <Clock size={13} /> {recipe.prepTimeMins} min
                </span>
              </div>
              <h3 style={{ marginBottom: 4 }}>{recipe.title}</h3>
              <p className="muted" style={{ fontSize: '0.84rem', marginBottom: '0.6rem' }}>
                {recipe.description}
              </p>
              <div style={{ fontSize: '0.84rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                {recipe.calories} kcal · P {recipe.protein}g · C {recipe.carbs}g · F {recipe.fat}g
              </div>
              {recipe.swaps?.length > 0 && (
                <div className="muted" style={{ fontSize: '0.78rem' }}>
                  Swap: {recipe.swaps[0].original} → {recipe.swaps[0].alternative}
                </div>
              )}
            </div>

            <div className="row">
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleLogRecipe(recipe)}>
                Log to Today
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => handleAssignToPlan(recipe)}>
                <CalendarPlus size={14} /> Plan ({selectedDay.slice(0, 3)})
              </button>
            </div>
          </div>
        ))}
      </div>

      <MealPlanner slots={slots} onRemoveSlot={handleRemoveSlot} />
    </div>
  );
}
