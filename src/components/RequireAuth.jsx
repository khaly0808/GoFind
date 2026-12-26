import { Navigate, useLocation } from "react-router-dom";
import { authState } from "../lib/authState";
import { useAuth } from "../lib/AuthContext";

export default function RequireAuth({ role, children }) {
  const { session, profile, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="container section">Loading...</p>;
  if (!session) return <Navigate to="/login" state={authState(location)} replace />;
  if (role && profile && profile.role !== role)
    return <p className="container section">This page is for {role}s only.</p>;
  return children;
}