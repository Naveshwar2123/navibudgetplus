import React from 'react';
import { usePlan } from '../../contexts/PlanContext';

export default function GuidanceContainer() {
    const { state, dispatch } = usePlan();

    if (state.guidanceNotes.length === 0) return null;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto 2rem auto' }}>
            {state.guidanceNotes.map(note => (
                <div key={note.id} className="animate-slide-down" style={{
                    background: 'rgba(99, 102, 241, 0.1)',
                    borderLeft: '4px solid var(--color-secondary)',
                    padding: '1rem',
                    borderRadius: '0 var(--radius-md) var(--radius-md) 0',
                    marginBottom: '1rem',
                    position: 'relative'
                }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-secondary)', fontWeight: 'bold', marginBottom: '0.25rem', display: 'flex', justifyContent: 'space-between' }}>
                        <span>ADVISOR NOTE</span>
                        <span>{new Date(note.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                        {note.text}
                    </div>
                </div>
            ))}
            {state.guidanceNotes.length > 0 && (
                <div style={{ textAlign: 'right' }}>
                    <button
                        onClick={() => dispatch({ type: 'CLEAR_NOTES' })}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }}
                    >
                        Dismiss All Guidance
                    </button>
                </div>
            )}
        </div>
    );
}
