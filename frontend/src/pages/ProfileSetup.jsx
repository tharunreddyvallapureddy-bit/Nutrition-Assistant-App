import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DIETARY_OPTIONS = ['vegetarian', 'vegan', 'gluten-free', 'high-protein', 'dairy-free'];
const ALLERGY_OPTIONS = ['dairy', 'peanuts', 'gluten', 'soy', 'shellfish'];

export default function ProfileSetup() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    age: user?.profile?.age || 28,
    gender: user?.profile?.gender || 'other',
    heightCm: user?.profile?.heightCm || 170,
    weightKg: user?.profile?.weightKg || 70,
    activityLevel: user?.profile?.activityLevel || 'moderate',
    goal: user?.profile?.goal || 'maintain',
    dietaryPreferences: user?.profile?.dietaryPreferences || [],
    allergies: user?.profile?.allergies || [],
    units: user?.profile?.units || 'metric',
    consentToShareWithPro: Boolean(user?.consentToShareWithPro),
  });
  const [savedMsg, setSavedMsg] = useState('');
  const [saving, setSaving] = useState(false);

  function toggleArrayField(field, value) {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((x) => x !== value) : [...prev[field], value],
      };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await updateProfile({
        name: form.name,
        consentToShareWithPro: form.consentToShareWithPro,
        profile: {
          age: Number(form.age),
          gender: form.gender,
          heightCm: Number(form.heightCm),
          weightKg: Number(form.weightKg),
          activityLevel: form.activityLevel,
          goal: form.goal,
          dietaryPreferences: form.dietaryPreferences,
          allergies: form.allergies,
          units: form.units,
        },
      });
      setSavedMsg('Profile updated & BMR/TDEE targets recalculated.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Health Profile &amp; Targets</h1>
          <p className="muted">Your BMR, TDEE, and daily macro targets update automatically when you save.</p>
        </div>
      </div>

      <div className="grid-2">
        <form className="card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Age</label>
              <input type="number" min="13" max="120" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other / Prefer not to say</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Height (cm)</label>
              <input type="number" min="80" max="250" value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Weight (kg)</label>
              <input type="number" min="25" max="350" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Activity Level</label>
              <select value={form.activityLevel} onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}>
                <option value="sedentary">Sedentary (Desk job)</option>
                <option value="light">Light (1–3 days/wk)</option>
                <option value="moderate">Moderate (3–5 days/wk)</option>
                <option value="active">Active (6–7 days/wk)</option>
                <option value="very_active">Very Active (Athlete)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Goal</label>
              <select value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })}>
                <option value="lose_weight">Lose Weight</option>
                <option value="maintain">Maintain</option>
                <option value="gain_muscle">Gain Muscle</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Dietary Preferences</label>
            <div className="row">
              {DIETARY_OPTIONS.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  className={`btn btn-sm ${form.dietaryPreferences.includes(tag) ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => toggleArrayField('dietaryPreferences', tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Allergies / Exclusions</label>
            <div className="row">
              {ALLERGY_OPTIONS.map((alg) => (
                <button
                  type="button"
                  key={alg}
                  className={`btn btn-sm ${form.allergies.includes(alg) ? 'btn-danger' : 'btn-outline'}`}
                  onClick={() => toggleArrayField('allergies', alg)}
                >
                  {alg}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              id="consentToggle"
              type="checkbox"
              checked={form.consentToShareWithPro}
              onChange={(e) => setForm({ ...form, consentToShareWithPro: e.target.checked })}
              style={{ width: 'auto' }}
            />
            <label htmlFor="consentToggle" style={{ margin: 0 }}>
              Allow sharing my meal logs with a nutritionist when I book a consultation
            </label>
          </div>

          {savedMsg && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--primary)', fontSize: '0.88rem', marginBottom: '0.75rem' }}>
              <CheckCircle2 size={16} /> {savedMsg}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save & Recalculate Targets'}
          </button>
        </form>

        <div className="card">
          <h3 style={{ marginBottom: '0.75rem' }}>Calculated Daily Targets</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
            <div style={{ background: 'var(--surface-alt)', padding: '0.9rem', borderRadius: 10 }}>
              <span className="muted">BMR</span>
              <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{user?.targets?.bmr || 1600} kcal</div>
            </div>
            <div style={{ background: 'var(--surface-alt)', padding: '0.9rem', borderRadius: 10 }}>
              <span className="muted">TDEE (Maintenance)</span>
              <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{user?.targets?.tdee || 2200} kcal</div>
            </div>
            <div style={{ background: 'var(--primary-soft)', padding: '0.9rem', borderRadius: 10 }}>
              <span className="muted">Daily Calorie Target</span>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--primary)' }}>
                {user?.targets?.targetCalories || 2200} kcal
              </div>
            </div>
            <div style={{ background: 'var(--surface-alt)', padding: '0.9rem', borderRadius: 10 }}>
              <span className="muted">Macro Split (P / C / F)</span>
              <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                {user?.targets?.targetProtein}g / {user?.targets?.targetCarbs}g / {user?.targets?.targetFat}g
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
