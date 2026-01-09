import React from 'react';

export default function CoachModeToggle({ isCoachMode, setIsCoachMode }) {
    return (
        <div style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            zIndex: 1000,
            background: 'var(--bg-panel)',
            padding: '0.5rem 1rem',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-highlight)',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
        }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: isCoachMode ? 'var(--color-secondary)' : 'var(--text-secondary)' }}>
                {isCoachMode ? 'ADVISOR ACTIVE' : 'CLIENT VIEW'}
            </span>
            <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '40px', height: '20px' }}>
                <input
                    type="checkbox"
                    checked={isCoachMode}
                    onChange={() => setIsCoachMode(!isCoachMode)}
                    style={{ opacity: 0, width: 0, height: 0 }}
                />
                <span style={{
                    position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: isCoachMode ? 'var(--color-secondary)' : 'var(--bg-tertiary)',
                    borderRadius: '34px', transition: '.4s'
                }}>
                    <span style={{
                        position: 'absolute', content: "", height: '14px', width: '14px', left: '3px', bottom: '3px',
                        backgroundColor: 'white', borderRadius: '50%', transition: '.4s',
                        transform: isCoachMode ? 'translateX(20px)' : 'translateX(0)'
                    }} />
                </span>
            </label>
        </div>
    );
}
