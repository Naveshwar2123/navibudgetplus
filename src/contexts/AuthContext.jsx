import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
    getCurrentUser,
    createUser,
    authenticateUser,
    setSession,
    clearSession,
    updateUserPreferences,
    updateUserSalary,
    getUsers,
    saveUsers,
    deleteUser
} from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Check for existing session on mount
    useEffect(() => {
        const currentUser = getCurrentUser();
        if (currentUser) {
            setUser(currentUser);
        }
        setLoading(false);
    }, []);

    const login = useCallback(async (username, password) => {
        setError(null);

        const result = authenticateUser(username, password);

        if (result.success) {
            setSession(result.user.id);
            setUser(result.user);
            return { success: true };
        }

        setError(result.error);
        return { success: false, error: result.error };
    }, []);

    const register = useCallback(async (userData) => {
        setError(null);

        const result = createUser(userData);

        if (result.success) {
            setSession(result.user.id);
            setUser(result.user);
            return { success: true };
        }

        setError(result.error);
        return { success: false, error: result.error };
    }, []);

    const logout = useCallback(() => {
        clearSession();
        setUser(null); // This clears the state but doesn't delete data
    }, []);

    const deleteAccount = useCallback((userId) => {
        const success = deleteUser(userId || user?.id);
        if (success) {
            if (!userId || userId === user?.id) {
                // If deleting self
                logout();
            }
            return true;
        }
        return false;
    }, [user, logout]);

    const updatePreferences = useCallback((preferences) => {
        if (!user) return false;

        const success = updateUserPreferences(user.id, preferences);
        if (success) {
            setUser(prev => ({
                ...prev,
                preferences: { ...prev.preferences, ...preferences }
            }));
        }
        return success;
    }, [user]);

    const updateSalary = useCallback((salaryType, salaryAmount) => {
        if (!user) return false;

        const updatedUser = updateUserSalary(user.id, salaryType, salaryAmount);
        if (updatedUser) {
            setUser({ ...updatedUser, passwordHash: undefined });
            return true;
        }
        return false;
    }, [user]);

    const value = {
        user,
        loading,
        error,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        deleteAccount,
        updatePreferences,
        updateSalary
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
