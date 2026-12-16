
import {
  Menu,
  Bell,
  Search,
  LogOut
} from "lucide-react";

function Navbar({ activePage, username, role, onLogout }) {
  return (
    <header className="navbar">

      <div className="navbar-title">
        <Menu size={22} />
        <h2>{activePage}</h2>
      </div>

      <div className="navbar-actions">

        <Search size={20} className="nav-icon" />

        <div className="notification">
          <Bell size={20} />
        </div>

        <div className="profile">
          <div className="avatar">
            {username?.charAt(0).toUpperCase() || "U"}
          </div>

          <div>
            <strong>{username || "User"}</strong>
            <small>{role?.replace("_", " ") || "Employee"}</small>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Logout"
            className="logout-button"
          >
            <LogOut size={19} />
          </button>
        </div>

      </div>

    </header>
  );
}

export default Navbar;
