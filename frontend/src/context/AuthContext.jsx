import React, { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('user');
            if (!saved || saved === 'undefined' || saved === 'null') return null;
            return JSON.parse(saved);
        } catch { return null; }
    });

    const [token, setToken] = useState(() => localStorage.getItem('token') || null);

    const login = useCallback((userData) => {
        const { token: tok, ...rest } = userData;
        setUser(rest);
        setToken(tok);
        localStorage.setItem('user', JSON.stringify(rest));
        localStorage.setItem('token', tok);
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
    }, []);

    const updateUser = useCallback((newData) => {
        setUser((prev) => {
            const updated = { ...prev, ...newData };
            localStorage.setItem('user', JSON.stringify(updated));
            return updated;
        });
    }, []);

    return (
        <AuthContext.Provider value={{ user, token, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
};

export default AuthContext;
