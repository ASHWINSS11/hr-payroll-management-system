
import {
  LayoutDashboard,
  Building2,
  Users,
  CalendarCheck,
  CalendarDays,
  Wallet,
  FileText,
  UserCog
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Organization", icon: Building2 },
  { name: "Employees", icon: Users },
  { name: "Employee Details", icon: UserCog },
  { name: "Documents", icon: FileText },
  { name: "Attendance", icon: CalendarCheck },
  { name: "Leave Management", icon: CalendarDays },
  { name: "Salary Management", icon: Wallet },
  { name: "Payroll", icon: Wallet },
  { name: "Payslips", icon: FileText }
];

function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sidebar">

      <div className="brand">
        <h2>HR<span>PAYROLL</span></h2>
        <p>MANAGEMENT SYSTEM</p>
      </div>

      <p className="menu-heading">MAIN MENU</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`menu-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <p>HR & Payroll ERP</p>
        <small>Version 1.0</small>
      </div>

    </aside>
  );
}

export default Sidebar;
