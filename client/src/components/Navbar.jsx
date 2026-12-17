import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <Link className="brand" to="/">JobTrail</Link>
      {user && (
        <div className="nav-user">
          <nav className="nav-links" aria-label="Main navigation">
            <Link to="/">Dashboard</Link>
            <Link to="/applications">Applications</Link>
          </nav>
          <span>{user.name}</span>
          <button className="button button-secondary" type="button" onClick={logout}>
            Log out
          </button>
        </div>
      )}
    </header>
  );
}
