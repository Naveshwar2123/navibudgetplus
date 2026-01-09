import React, { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

export default function LanguageSelector() {
    const { language, setLanguage, languages } = useTheme();
    const [isOpen, setIsOpen] = useState(false);

    const toggleOpen = () => setIsOpen(!isOpen);

    const handleSelect = (code) => {
        setLanguage(code);
        setIsOpen(false);
    };

    return (
        <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', zIndex: 50 }}>
            {/* Main Toggle Button */}
            <button
                onClick={toggleOpen}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                    padding: '0.6rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.3s ease',
                    boxShadow: isOpen ? '0 0 15px var(--color-primary-glow)' : 'none',
                    borderColor: isOpen ? 'var(--color-primary)' : 'var(--border-subtle)'
                }}
            >
                <span style={{ fontSize: '1.2rem' }}>🌐</span>
                <span style={{ textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.85rem' }}>
                    {languages.find(l => l.code === language)?.name || 'Language'}
                </span>
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div style={{
                    position: 'absolute',
                    top: '110%',
                    right: 0,
                    background: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid var(--color-primary)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: '180px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                    animation: 'slideIn 0.2s ease',
                    backdropFilter: 'blur(12px)'
                }}>
                    {languages.map(lang => (
                        <button
                            key={lang.code}
                            onClick={() => handleSelect(lang.code)}
                            style={{
                                padding: '0.8rem 1rem',
                                background: language === lang.code ? 'rgba(0, 212, 170, 0.1)' : 'transparent',
                                border: 'none',
                                borderLeft: language === lang.code ? '3px solid var(--color-primary)' : '3px solid transparent',
                                color: language === lang.code ? '#fff' : 'var(--text-secondary)',
                                cursor: 'pointer',
                                textAlign: 'left',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                                if (language !== lang.code) {
                                    e.target.style.background = 'rgba(255,255,255,0.05)';
                                    e.target.style.color = 'var(--text-primary)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (language !== lang.code) {
                                    e.target.style.background = 'transparent';
                                    e.target.style.color = 'var(--text-secondary)';
                                }
                            }}
                        >
                            {lang.name}
                            {language === lang.code && <span style={{ color: 'var(--color-primary)' }}>●</span>}
                        </button>
                    ))}
                </div>
            )}
            <style>
                {`
                    @keyframes slideIn {
                        from { opacity: 0; transform: translateY(-10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                `}
            </style>
        </div>
    );
}
