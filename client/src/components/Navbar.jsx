import { Link, NavLink } from 'react-router-dom';
import { Activity, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <Activity size={20} color="#38bdf8" />
        PulseGuard
      </Link>
      <div className="nav-links">
        <NavLink to="/" end>
          Dashboard
        </NavLink>
        <NavLink to="/incidents">Incidents</NavLink>
        <span className="muted">{user?.name}</span>
        <button className="btn btn-secondary" onClick={logout}>
          <LogOut size={15} /> Logout
        </button>
      </div>
    </nav>
  );
}
