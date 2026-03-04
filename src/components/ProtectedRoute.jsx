import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { token, loading } = useAuth();

  // لو لسه بيتحقق من الـ token انتظر
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // لو مفيش token روح الـ login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // لو في token اعرض الصفحة
  return children;
}
