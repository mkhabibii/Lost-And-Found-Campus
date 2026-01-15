import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
    persist(
        (set) => ({
            token: null,
            user: null,
            isAuthenticated: false,

            login: (token, user) => {
                localStorage.setItem('adminToken', token);
                localStorage.setItem('adminUser', JSON.stringify(user));
                set({ token, user, isAuthenticated: true });
            },

            logout: () => {
                localStorage.removeItem('adminToken');
                localStorage.removeItem('adminUser');
                set({ token: null, user: null, isAuthenticated: false });
            },

            checkAuth: () => {
                const token = localStorage.getItem('adminToken');
                const userStr = localStorage.getItem('adminUser');
                if (token && userStr) {
                    try {
                        const user = JSON.parse(userStr);
                        set({ token, user, isAuthenticated: true });
                        return true;
                    } catch (error) {
                        console.error('Error parsing user data:', error);
                        return false;
                    }
                }
                return false;
            },
        }),
        {
            name: 'admin-auth-storage',
        }
    )
);

export default useAuthStore;
