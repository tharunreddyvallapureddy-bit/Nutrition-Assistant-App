import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';

const AISLES = ['Produce', 'Proteins', 'Dairy & Alternatives', 'Grains & Pantry', 'Spices & Condiments', 'Other'];

export default function GroceryList() {
  const [groceryItems, setGroceryItems] = useState([]);
  const [customItems, setCustomItems] = useState([]);
  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState('1');
  const [newAisle, setNewAisle] = useState('Produce');

  useEffect(() => {
    apiRequest('/meal-plan').then((data) => {
      setGroceryItems(data.groceryItems || []);
      setCustomItems(data.customItems || []);
    });
  }, []);

  async function toggleIngredient(key) {
    const data = await apiRequest('/meal-plan/grocery/toggle', {
      method: 'POST',
      body: JSON.stringify({ key }),
    });
    setGroceryItems(data.groceryItems || []);
  }

  async function toggleCustom(customItemId) {
    const data = await apiRequest('/meal-plan/grocery/toggle', {
      method: 'POST',
      body: JSON.stringify({ customItemId }),
    });
    setCustomItems(data.customItems || []);
  }

  async function addCustomItem(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    const data = await apiRequest('/meal-plan/grocery/custom', {
      method: 'POST',
      body: JSON.stringify({ name: newName, quantity: newQty, aisle: newAisle }),
    });
    setCustomItems(data.customItems || []);
    setNewName('');
    setNewQty('1');
  }

  async function removeCustomItem(id) {
    const data = await apiRequest(`/meal-plan/grocery/custom/${id}`, { method: 'DELETE' });
    setCustomItems(data.customItems || []);
  }

  // Group auto-generated + custom items by aisle
  const grouped = AISLES.map((aisle) => ({
    aisle,
    auto: groceryItems.filter((i) => i.aisle === aisle),
    custom: customItems.filter((i) => i.aisle === aisle),
  })).filter((g) => g.auto.length > 0 || g.custom.length > 0);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Smart Grocery List</h1>
          <p className="muted">Auto-generated from your Weekly Meal Plan, organized by store aisle.</p>
        </div>
      </div>

      <form className="card" onSubmit={addCustomItem} style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ marginBottom: '0.75rem' }}>Add Custom Item</h3>
        <div className="row">
          <div style={{ flex: 2, minWidth: 180 }}>
            <input
              placeholder="e.g. Sparkling Water, Olive Oil..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
          <div style={{ width: 110 }}>
            <input placeholder="Qty" value={newQty} onChange={(e) => setNewQty(e.target.value)} />
          </div>
          <div style={{ width: 180 }}>
            <select value={newAisle} onChange={(e) => setNewAisle(e.target.value)}>
              {AISLES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary">
            <Plus size={16} /> Add
          </button>
        </div>
      </form>

      {grouped.length === 0 ? (
        <div className="card">
          <p className="muted">
            Your grocery list is empty. Assign recipes in the <strong>Recipes &amp; Planner</strong> tab or add custom items above.
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {grouped.map((group) => (
            <div key={group.aisle} className="card">
              <h3 style={{ marginBottom: '0.65rem', color: 'var(--primary)' }}>{group.aisle}</h3>

              {group.auto.map((item) => (
                <label
                  key={item.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.4rem 0',
                    borderBottom: '1px solid var(--border)',
                    cursor: 'pointer',
                    fontWeight: 500,
                    color: item.checked ? 'var(--muted)' : 'var(--text)',
                    textDecoration: item.checked ? 'line-through' : 'none',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => toggleIngredient(item.key)}
                    style={{ width: 'auto' }}
                  />
                  <span>
                    {item.name} <span className="muted">({item.quantities.join(' + ')})</span>
                  </span>
                </label>
              ))}

              {group.custom.map((item) => (
                <div
                  key={item._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.4rem 0',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      margin: 0,
                      cursor: 'pointer',
                      fontWeight: 500,
                      color: item.checked ? 'var(--muted)' : 'var(--text)',
                      textDecoration: item.checked ? 'line-through' : 'none',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleCustom(item._id)}
                      style={{ width: 'auto' }}
                    />
                    <span>
                      {item.name} <span className="muted">({item.quantity})</span>
                    </span>
                  </label>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => removeCustomItem(item._id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
