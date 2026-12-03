import { useState } from 'react';
import { Salad, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [goal, setGoal] = useState('maintain');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register({ name, email, password, profile: { goal } });
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ maxWidth: 440, margin: '3rem auto', padding: '0 1rem' }}>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
          <Salad size={26} />
          <h2>NutriPulse</h2>
        </div>
        <p className="muted" style={{ marginBottom: '1.25rem' }}>
          {isRegister
            ? 'Create your personalized nutrition profile and daily macro targets.'
            : 'Sign in to track your meals, plan recipes, and build smart grocery lists.'}
        </p>

        {error && (
          <div style={{ background: '#fee2e2', color: '#991b1b', padding: '0.65rem', borderRadius: 8, marginBottom: '0.85rem', fontSize: '0.88rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label>Full Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Aarav Mehta" />
            </div>
          )}

          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="At least 6 characters" />
          </div>

          {isRegister && (
            <div className="form-group">
              <label>Primary Goal</label>
              <select value={goal} onChange={(e) => setGoal(e.target.value)}>
                <option value="lose_weight">Fat Loss (-400 kcal/day)</option>
                <option value="maintain">Maintain &amp; Build Habits</option>
                <option value="gain_muscle">Lean Muscle Gain (+300 kcal/day)</option>
              </select>
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.35rem' }} disabled={submitting}>
            {submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.88rem' }}>
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}
          >
            {isRegister ? 'Already have an account? Sign in' : "New here? Create a free account"}
          </button>
        </div>

        <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--muted)' }}>
          <ShieldCheck size={16} style={{ flexShrink: 0 }} />
          <span>Built to complement—not replace—qualified medical or clinical nutrition care.</span>
        </div>
      </div>
    </div>
  );
}
