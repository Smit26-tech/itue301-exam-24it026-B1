import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="brand-link">
          SwiftParcel
        </Link>
      </div>

      <div className="navbar-links">
        {token ? (
          <>
            <Link to="/book" className="nav-link">
              Book Parcel
            </Link>
            <Link to="/my-parcels" className="nav-link">
              My Parcels
            </Link>
            {role === 'agent' && (
              <Link to="/agent" className="nav-link">
                Agent Panel
              </Link>
            )}
            <span className="nav-user">
              {customer?.name} ({role})
            </span>
            <button type="button" onClick={handleLogout} className="btn btn-logout">
              Logout
            </button>
          </>
        ) : (
          <Link to="/" className="nav-link">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}
