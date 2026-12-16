import { LogOut, Menu } from "lucide-react";
import { ROLE_LABELS } from "../config/roleConfig";

function Navbar({ activePage, username, role, onLogout, onToggleSidebar }) {
  return (
    <header className="navbar">
      <div className="navbar-title">
        <button
          type="button"
          className="nav-menu-button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
        >
          <Menu size={21} />
        </button>
        <div>
          <span className="navbar-eyebrow">HR PAYROLL WORKSPACE</span>
          <h1>{activePage}</h1>
        </div>
      </div>
      <div className="navbar-actions">
        <div className="profile">
          <div className="avatar">{username?.charAt(0).toUpperCase() || "U"}</div>
          <div className="profile-copy">
            <strong>{username || "User"}</strong>
            <small>{ROLE_LABELS[role] || "Account"}</small>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            className="logout-button"
          >
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
