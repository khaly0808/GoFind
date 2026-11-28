import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";

export default function RequireAuth({ role, children }) {
  const { session, profile, loading } = useAuth();
  if (loading) return <p className="container section">Loading...</p>;
  if (!session) return <Navigate to="/login" replace />;
  if (role && profile && profile.role !== role)
    return <p className="container section">This page is for {role}s only.</p>;
  return children;
}