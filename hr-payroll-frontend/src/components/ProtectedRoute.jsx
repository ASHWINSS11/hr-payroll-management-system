import { Navigate } from "react-router-dom";
import { getRoleHome } from "../config/roleConfig";

export default function ProtectedRoute({ user, roles, children }) {
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }
  return children;
}
