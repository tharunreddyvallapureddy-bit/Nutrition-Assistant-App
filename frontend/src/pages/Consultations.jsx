import { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, CalendarCheck2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Consultations() {
  const { user } = useAuth();
  const [nutritionists, setNutritionists] = useState([]);
  const [articles, setArticles] = useState([]);
  const [consultations, setConsultations] = useState([]);

  const [selectedPro, setSelectedPro] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [goalSummary, setGoalSummary] = useState('');
  const [shareLogsConsent, setShareLogsConsent] = useState(Boolean(user?.consentToShareWithPro));
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    Promise.all([apiRequest('/consultations/directory'), apiRequest('/consultations')]).then(([dir, mine]) => {
      setNutritionists(dir.nutritionists || []);
      setArticles(dir.articles || []);
      if (dir.nutritionists?.length) setSelectedPro(dir.nutritionists[0].id);
      setConsultations(mine.consultations || []);
    });
  }, []);

  async function handleBook(e) {
    e.preventDefault();
    setFeedback('');
    const data = await apiRequest('/consultations', {
      method: 'POST',
      body: JSON.stringify({
        nutritionistId: selectedPro,
        preferredDate,
        goalSummary,
        shareLogsConsent,
      }),
    });
    setConsultations((prev) => [data.consultation, ...prev]);
    setGoalSummary('');
    setFeedback('Consultation request submitted.');
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Nutritionist Connect &amp; Learning Hub</h1>
          <p className="muted">Connect with credentialed nutrition professionals and explore evidence-based guides.</p>
        </div>
      </div>

      <div className="disclaimer-banner">
        <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Medical &amp; Clinical Boundary Disclaimer:</strong> NutriPulse provides general nutritional guidance and
          habit tracking. It is designed to complement—not replace—personalized medical or clinical nutrition therapy.
          Consult a qualified physician or registered dietitian for medical conditions.
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '0.85rem' }}>Verified Nutritionists</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {nutritionists.map((pro) => (
              <div
                key={pro.id}
                style={{
                  border: selectedPro === pro.id ? '2px solid var(--primary)' : '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '0.85rem',
                  cursor: 'pointer',
                }}
                onClick={() => setSelectedPro(pro.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong>{pro.name}</strong>
                  <span className="badge">{pro.experienceYears} yrs exp</span>
                </div>
                <div className="muted" style={{ fontSize: '0.82rem', marginBottom: 4 }}>
                  {pro.credentials} · {pro.specialty}
                </div>
                <p style={{ fontSize: '0.85rem' }}>{pro.bio}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '0.85rem' }}>Request a Consultation</h3>
          <form onSubmit={handleBook}>
            <div className="form-group">
              <label>Selected Specialist</label>
              <select value={selectedPro} onChange={(e) => setSelectedPro(e.target.value)}>
                {nutritionists.map((pro) => (
                  <option key={pro.id} value={pro.id}>
                    {pro.name} — {pro.specialty}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Preferred Date</label>
              <input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Your Goals &amp; Questions</label>
              <textarea
                rows={3}
                required
                placeholder="Share your nutrition goals, dietary preferences, or questions..."
                value={goalSummary}
                onChange={(e) => setGoalSummary(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                id="shareLogsConsent"
                type="checkbox"
                checked={shareLogsConsent}
                onChange={(e) => setShareLogsConsent(e.target.checked)}
                style={{ width: 'auto' }}
              />
              <label htmlFor="shareLogsConsent" style={{ margin: 0 }}>
                I explicitly opt in to share my recent meal logs with this nutritionist
              </label>
            </div>

            {feedback && <p style={{ color: 'var(--primary)', fontSize: '0.88rem', marginBottom: '0.6rem' }}>{feedback}</p>}

            <button type="submit" className="btn btn-primary">
              <CalendarCheck2 size={16} /> Submit Request
            </button>
          </form>

          {consultations.length > 0 && (
            <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
              <h4 style={{ marginBottom: '0.5rem' }}>Your Requests</h4>
              {consultations.map((c) => (
                <div key={c._id} style={{ padding: '0.45rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.86rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{c.nutritionistName}</strong>
                    <span className="badge">{c.status}</span>
                  </div>
                  <div className="muted">
                    {c.preferredDate} · Logs shared: {c.shareLogsConsent ? 'Yes' : 'No'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Educational Hub */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
          <BookOpen size={18} color="var(--primary)" />
          <h3>Educational Resources</h3>
        </div>
        <div className="grid-2">
          {articles.map((art) => (
            <div key={art.id} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span className="badge">{art.category}</span>
                <span className="muted" style={{ fontSize: '0.78rem' }}>
                  {art.readTime}
                </span>
              </div>
              <h4 style={{ marginBottom: 4 }}>{art.title}</h4>
              <p className="muted" style={{ fontSize: '0.86rem' }}>
                {art.summary}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
