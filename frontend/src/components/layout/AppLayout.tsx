
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  Layers3,
  Plus,
  Search,
  Users,
} from "lucide-react";
import "./AppLayout.css";

const navigation = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Projects", path: "/projects", icon: FolderKanban },
  { label: "Tasks", path: "/tasks", icon: CheckSquare },
  { label: "Teams", path: "/teams", icon: Users },
];

function AppLayout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="brand" aria-label="TeamFlow home">
            <span className="brand-icon">
              <Layers3 size={21} strokeWidth={2.2} />
            </span>
            <span className="brand-name">TeamFlow</span>
          </Link>

          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map(({ label, path }) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                className={({ isActive }) =>
                  `desktop-nav-link${isActive ? " active" : ""}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <label className="header-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search TeamFlow"
              />
              <kbd>⌘ K</kbd>
            </label>

            <Link to="/tasks" className="new-task-button">
              <Plus size={17} />
              <span>New task</span>
            </Link>

            <button className="user-avatar" type="button" aria-label="User profile">
              T
            </button>
          </div>

          <button className="mobile-avatar" type="button" aria-label="User profile">
            T
          </button>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {[
          { label: "Home", path: "/", icon: LayoutDashboard },
          { label: "Projects", path: "/projects", icon: FolderKanban },
          { label: "Tasks", path: "/tasks", icon: CheckSquare },
          { label: "Teams", path: "/teams", icon: Users },
        ].map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `mobile-nav-link${isActive ? " active" : ""}`
            }
          >
            <Icon size={19} strokeWidth={1.9} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default AppLayout;
