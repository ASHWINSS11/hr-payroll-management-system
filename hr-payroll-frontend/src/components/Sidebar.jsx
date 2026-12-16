import { NavLink } from "react-router-dom";
import { getRoleRoutes } from "../config/roleConfig";

function Sidebar({ role, currentPath, isOpen = false, onNavigate }) {
  return (
    <aside className={`sidebar${isOpen ? " sidebar-open" : ""}`}>
      <NavLink className="brand" to="/dashboard" onClick={onNavigate}>
        <span className="brand-mark">H</span>
        <span className="brand-copy">
          <strong>HR<span>PAYROLL</span></strong>
          <small>MANAGEMENT SYSTEM</small>
        </span>
      </NavLink>

      <p className="menu-heading">WORKSPACE</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {getRoleRoutes(role).map((item) => {
          const Icon = item.icon;
          const active = item.path === currentPath;
          return (
            <NavLink
              key={`${item.path}-${item.label}`}
              to={item.path}
              onClick={onNavigate}
              className={`menu-item${active ? " active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-footer-dot" />
        <div><strong>HR &amp; Payroll</strong><small>Secure workspace</small></div>
      </div>
    </aside>
  );
}

export default Sidebar;
