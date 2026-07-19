import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/store/auth-store";

export function ProtectedRoute() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const role = useAuthStore((s) => s.role);

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }
  if (role && role !== "DOCTOR" && role !== "ADMIN") {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
