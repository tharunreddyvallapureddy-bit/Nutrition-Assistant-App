import { NavLink } from 'react-router-dom';
import { Salad, LayoutDashboard, UtensilsCrossed, ShoppingCart, Stethoscope, UserCog, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          <Salad size={22} />
          <span>NutriPulse</span>
        </NavLink>

        {user && (
          <nav className="nav-links">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={16} /> Dashboard
            </NavLink>
            <NavLink to="/recipes" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <UtensilsCrossed size={16} /> Recipes &amp; Planner
            </NavLink>
            <NavLink to="/grocery" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ShoppingCart size={16} /> Grocery List
            </NavLink>
            <NavLink to="/consultations" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Stethoscope size={16} /> Pro &amp; Learn
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <UserCog size={16} /> Profile
            </NavLink>
            <button type="button" className="btn btn-outline btn-sm" onClick={logout} title="Sign out">
              <LogOut size={15} />
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
