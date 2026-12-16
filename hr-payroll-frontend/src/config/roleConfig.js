import {
  Banknote,
  Building2,
  CalendarCheck,
  CalendarDays,
  FileText,
  LayoutDashboard,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";

export const ROLES = ["ADMIN", "HR_MANAGER", "PAYROLL_MANAGER", "EMPLOYEE"];

export const ROLE_LABELS = {
  ADMIN: "Administrator",
  HR_MANAGER: "HR Manager",
  PAYROLL_MANAGER: "Payroll Manager",
  EMPLOYEE: "Employee",
};

export const ROUTES = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ROLES },
  { path: "/organization/branches", label: "Branch Management", icon: Building2, roles: ["ADMIN", "HR_MANAGER"] },
  { path: "/organization/departments", label: "Department Management", icon: Building2, roles: ["ADMIN", "HR_MANAGER"] },
  { path: "/organization/designations", label: "Designation Management", icon: UserCog, roles: ["ADMIN", "HR_MANAGER"] },
  { path: "/employees", label: "Employee Management", icon: Users, roles: ["ADMIN", "HR_MANAGER"] },
  { path: "/employee-details", label: "My Profile", icon: UserCog, roles: ["EMPLOYEE"] },
  { path: "/employee-details", label: "Employee Details", icon: UserCog, roles: ["ADMIN", "HR_MANAGER"] },
  { path: "/documents", label: "My Documents", icon: FileText, roles: ["EMPLOYEE"] },
  { path: "/documents", label: "Employee Documents", icon: FileText, roles: ["ADMIN", "HR_MANAGER"] },
  { path: "/attendance", label: "My Attendance", icon: CalendarCheck, roles: ["EMPLOYEE"] },
  { path: "/attendance", label: "Attendance", icon: CalendarCheck, roles: ["ADMIN", "HR_MANAGER"] },
  { path: "/leave", label: "My Leave", icon: CalendarDays, roles: ["EMPLOYEE"] },
  { path: "/leave", label: "Leave Management", icon: CalendarDays, roles: ["ADMIN", "HR_MANAGER"] },
  { path: "/salary-management", label: "Salary Management", icon: Banknote, roles: ["ADMIN", "PAYROLL_MANAGER"] },
  { path: "/payroll", label: "Payroll Processing", icon: Wallet, roles: ["ADMIN", "PAYROLL_MANAGER"] },
  { path: "/payslips", label: "My Payslips", icon: FileText, roles: ["EMPLOYEE"] },
  { path: "/payslips", label: "Payslips", icon: FileText, roles: ["ADMIN", "PAYROLL_MANAGER"] },
  { path: "/users", label: "User Management", icon: Users, roles: ["ADMIN"] },
];

export const getRoleRoutes = (role) => ROUTES.filter((item) => item.roles.includes(role));

export const getRoleHome = (role) =>
  ROLES.includes(role) ? "/dashboard" : "/login";

const LEGACY_ROUTE_LABELS = {
  Employees: "/employees",
  Payroll: "/payroll",
  Payslips: "/payslips",
  Attendance: "/attendance",
  "Leave Management": "/leave",
  "Employee Details": "/employee-details",
  Documents: "/documents",
  Organization: "/organization/branches",
  "Salary Management": "/salary-management",
};

export const getRouteForLabel = (label, role) => {
  const permittedRoutes = getRoleRoutes(role);
  const route = permittedRoutes.find((item) => item.label === label)?.path
    || LEGACY_ROUTE_LABELS[label];
  return route && permittedRoutes.some((item) => item.path === route)
    ? route
    : getRoleHome(role);
};

export const getPageTitle = (pathname, role) =>
  getRoleRoutes(role).find((item) => item.path === pathname)?.label || "Dashboard";

export const dashboardDataAccess = {
  ADMIN: ["employees", "departments", "attendance", "leaves", "payroll", "payslips"],
  HR_MANAGER: ["employees", "departments", "attendance", "leaves"],
  PAYROLL_MANAGER: ["payroll", "payrollEmployees", "salaries", "payslips"],
  EMPLOYEE: ["profile", "attendance", "leaves", "payslips"],
};
