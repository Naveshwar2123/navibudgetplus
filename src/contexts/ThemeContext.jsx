import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const { user, updatePreferences } = useAuth();

    const [theme, setThemeState] = useState('dark');
    const [currency, setCurrencyState] = useState('₹');
    const [language, setLanguageState] = useState('en');

    // Load preferences from user or localStorage
    useEffect(() => {
        if (user?.preferences) {
            setThemeState(user.preferences.theme || 'dark');
            setCurrencyState(user.preferences.currency || '₹');
            setLanguageState(user.preferences.language || 'en');
        } else {
            // Load from localStorage for non-logged-in state
            const savedTheme = localStorage.getItem('smartfinance_theme');
            if (savedTheme) setThemeState(savedTheme);
        }
    }, [user]);

    // Apply theme to document
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('smartfinance_theme', theme);
    }, [theme]);

    const setTheme = useCallback((newTheme) => {
        setThemeState(newTheme);
        if (user) {
            updatePreferences({ theme: newTheme });
        }
    }, [user, updatePreferences]);

    const toggleTheme = useCallback(() => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    }, [theme, setTheme]);

    const setCurrency = useCallback((newCurrency) => {
        setCurrencyState(newCurrency);
        if (user) {
            updatePreferences({ currency: newCurrency });
        }
    }, [user, updatePreferences]);

    const setLanguage = useCallback((newLanguage) => {
        setLanguageState(newLanguage);
        if (user) {
            updatePreferences({ language: newLanguage });
        }
    }, [user, updatePreferences]);

    const currencies = [
        { symbol: '₹', name: 'Indian Rupee', code: 'INR' },
        { symbol: '$', name: 'US Dollar', code: 'USD' },
        { symbol: '€', name: 'Euro', code: 'EUR' },
        { symbol: '£', name: 'British Pound', code: 'GBP' },
        { symbol: '¥', name: 'Japanese Yen', code: 'JPY' }
    ];

    const languages = [
        { code: 'en', name: 'English' },
        { code: 'hi', name: 'Hindi' },
        { code: 'es', name: 'Spanish' },
        { code: 'fr', name: 'French' },
        { code: 'bn', name: 'Bengali' },
        { code: 'mr', name: 'Marathi' },
        { code: 'pa', name: 'Punjabi' },
        { code: 'ta', name: 'Tamil' }
    ];

    const value = {
        theme,
        currency,
        language,
        currencies,
        languages,
        setTheme,
        toggleTheme,
        setCurrency,
        setLanguage,
        isDark: theme === 'dark'
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}

export default ThemeContext;
