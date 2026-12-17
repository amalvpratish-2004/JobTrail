import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <Link className="brand" to="/">JobTrail</Link>
      {user && (
        <div className="nav-user">
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/applications">Applications</NavLink>
          </nav>
          <span>{user.name}</span>
          <button className="button logout-button" type="button" onClick={logout}>
            Log out
          </button>
        </div>
      )}
    </header>
  );
}
