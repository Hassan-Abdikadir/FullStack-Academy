import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

/* ─────────────────────────────────────────────────────────────────
   ThemeContext — Manages light/dark mode for all dashboard roles.
   - Persists theme per role in localStorage
   - Applies e.g. html.student-light-mode | instructor-light-mode | admin-light-mode
   - Cleans up on unmount (when user leaves the dashboard)
───────────────────────────────────────────────────────────────── */

const ALL_THEME_CLASSES = [
    'student-light-mode',
    'instructor-light-mode',
    'admin-light-mode',
];

const ThemeContext = createContext({
    theme: 'dark',
    setTheme: () => {},
    toggleTheme: () => {},
    isDark: true,
    isLight: false,
    role: 'student',
});

export const ThemeProvider = ({ role = 'student', children }) => {
    const storageKey = `${role}-dashboard-theme`;

    const [theme, setTheme] = useState(() => {
        return localStorage.getItem(storageKey) || 'dark';
    });

    /* ── Apply / remove the light-mode class on <html> ── */
    const applyTheme = useCallback((nextTheme, currentRole) => {
        // Always clean all theme classes first
        ALL_THEME_CLASSES.forEach(c => document.documentElement.classList.remove(c));

        if (nextTheme === 'light' && currentRole) {
            document.documentElement.classList.add(`${currentRole}-light-mode`);
        }
    }, []);

    useEffect(() => {
        applyTheme(theme, role);
        localStorage.setItem(storageKey, theme);

        // Cleanup when component unmounts (user navigates away from dashboard)
        return () => {
            ALL_THEME_CLASSES.forEach(c => document.documentElement.classList.remove(c));
        };
    }, [theme, role, storageKey, applyTheme]);

    /* ── When role changes (rare: e.g. admin switching portals), re-apply ── */
    useEffect(() => {
        applyTheme(theme, role);
    }, [role]); // eslint-disable-line react-hooks/exhaustive-deps

    const toggleTheme = useCallback(() => {
        setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
    }, []);

    const value = {
        theme,
        setTheme,
        toggleTheme,
        isDark: theme === 'dark',
        isLight: theme === 'light',
        role,
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);

export default ThemeContext;
