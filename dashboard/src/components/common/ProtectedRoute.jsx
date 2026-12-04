
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { LoaderCircle } from "lucide-react";

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useSelector(
    (state) => state.auth
  );

  // Wait for session verification
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={40}
            className="mx-auto animate-spin text-blue-600"
          />

          <p className="mt-3 text-sm text-slate-500">
            Verifying your session...
          </p>
        </div>
      </div>
    );
  }

  // Redirect unauthenticated users
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
