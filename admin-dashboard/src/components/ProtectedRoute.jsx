import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

export default function ProtectedRoute({ children }) {
    const { isAuthenticated, checkAuth } = useAuthStore();

    // Check auth on mount
    if (!isAuthenticated) {
        const hasAuth = checkAuth();
        if (!hasAuth) {
            return <Navigate to="/login" replace />;
        }
    }

    return children;
}
