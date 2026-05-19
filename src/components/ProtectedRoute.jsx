import { Navigate } from 'react-router-dom';
import { getAuthData } from '../utils/auth';

const ProtectedRoute = ({ children, adminOnly }) => {
  const auth = getAuthData();
  if (!auth) {
    return <Navigate to="/login" replace />;
  }
  if (adminOnly && auth.user.role !== 'Admin') {
    return <Navigate to="/" replace />;
  }
  return children;
};

export default ProtectedRoute;
