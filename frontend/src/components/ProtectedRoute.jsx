import { Navigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

/**
 * Protects routes by authentication and optional role.
 * - Not authenticated → redirect to /login
 * - Authenticated but role does not match requiredRole → redirect to /dashboard
 * - Otherwise renders children.
 *
 * @param {React.ReactNode} children
 * @param {string} [requiredRole] - e.g. 'staff' for campus staff only. Omit for any authenticated user.
 */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user } = useUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole != null) {
    const allowed =
      requiredRole === 'staff' ? ['staff', 'admin'] : requiredRole === 'admin' ? ['admin'] : [requiredRole];
    if (!allowed.includes(user.role)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
