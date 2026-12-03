import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Recipes from './pages/Recipes';
import GroceryList from './pages/GroceryList';
import Consultations from './pages/Consultations';
import ProfileSetup from './pages/ProfileSetup';

function ProtectedRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="container">
        <p className="muted">Loading NutriPulse...</p>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/recipes" element={<Recipes />} />
      <Route path="/grocery" element={<GroceryList />} />
      <Route path="/consultations" element={<Consultations />} />
      <Route path="/profile" element={<ProfileSetup />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <ProtectedRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
