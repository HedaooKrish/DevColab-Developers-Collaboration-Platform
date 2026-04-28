import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AppShell = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div>
            <div className="brand-mark">DC</div>
            <h1>DevColab</h1>
            <p className="muted">Ship together with calm, clarity, and realtime flow.</p>
          </div>

          <nav className="nav-stack">
            <NavLink to="/" end className="nav-link">
              Dashboard
            </NavLink>
            <NavLink to="/projects" className="nav-link">
              Projects
            </NavLink>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div>
            <strong>{user?.name}</strong>
            <p className="muted small-text">{user?.email}</p>
          </div>
          <button className="ghost-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
};

export default AppShell;
