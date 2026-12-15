
import { Menu, Bell, Search, ChevronDown } from "lucide-react";

function Navbar({ activePage }) {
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
          <div className="avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <small>HR Admin</small>
          </div>
          <ChevronDown size={16} />
        </div>

      </div>

    </header>
  );
}

export default Navbar;
