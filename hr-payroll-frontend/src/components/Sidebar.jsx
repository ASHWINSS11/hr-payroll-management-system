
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
  { name: "Dashboard", icon: LayoutDashboard, roles: ["ADMIN", "HR_MANAGER", "PAYROLL_MANAGER", "EMPLOYEE"] },
  { name: "Organization", icon: Building2, roles: ["ADMIN", "HR_MANAGER"] },
  { name: "Employees", icon: Users, roles: ["ADMIN", "HR_MANAGER"] },
  { name: "Employee Details", icon: UserCog, roles: ["ADMIN", "HR_MANAGER"] },
  { name: "Documents", icon: FileText, roles: ["ADMIN", "HR_MANAGER"] },
  { name: "Attendance", icon: CalendarCheck, roles: ["ADMIN", "HR_MANAGER", "EMPLOYEE"] },
  { name: "Leave Management", icon: CalendarDays, roles: ["ADMIN", "HR_MANAGER", "EMPLOYEE"] },
  { name: "Salary Management", icon: Wallet, roles: ["ADMIN", "PAYROLL_MANAGER"] },
  { name: "Payroll", icon: Wallet, roles: ["ADMIN", "PAYROLL_MANAGER"] },
  { name: "Payslips", icon: FileText, roles: ["ADMIN", "PAYROLL_MANAGER", "EMPLOYEE"] }
];

function Sidebar({ activePage, setActivePage, role }) {

  const filteredItems = menuItems.filter((item) =>
    item.roles.includes(role)
  );

  return (
    <aside className="sidebar">

      <div className="brand">
        <h2>HR<span>PAYROLL</span></h2>
        <p>MANAGEMENT SYSTEM</p>
      </div>

      <p className="menu-heading">MAIN MENU</p>

      <nav>
        {filteredItems.map((item) => {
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
