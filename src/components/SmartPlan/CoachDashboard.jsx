import React, { useMemo, useState } from 'react';
import { usePlan } from '../../contexts/PlanContext';
import { runSimulation } from '../../utils/simulationEngine';

export default function CoachDashboard() {
    const { state, dispatch } = usePlan();
    const [note, setNote] = useState('');

    // Run a "Standard" simulation to get baseline risk scores
    const { scores } = useMemo(() => {
        return runSimulation(state, { incomeShock: false, expenseSpike: false, inflation: false });
    }, [state]);

    const handleAddNote = () => {
        if (!note.trim()) return;
        dispatch({ type: 'ADD_NOTE', payload: note });
        setNote('');
    };

    return (
        <div className="animate-scale-in" style={{
            position: 'fixed', top: '100px', right: '2rem', width: '350px',
            background: 'rgba(15, 23, 42, 0.95)', border: '1px solid var(--color-secondary)',
            backdropFilter: 'blur(10px)', borderRadius: 'var(--radius-lg)', padding: '1.5rem',
            zIndex: 900, boxShadow: 'var(--shadow-xl)'
        }}>
            <div style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border-subtle)', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.1rem', color: 'var(--color-secondary)' }}>ADVISOR PANEL</h3>
                <span style={{ fontSize: '0.7rem', background: 'var(--color-secondary)', color: 'white', padding: '2px 6px', borderRadius: '4px' }}>LIVE</span>
            </div>

            {/* Risk Scores */}
            <div className="flex justify-between mb-lg">
                <div className="text-center">
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: scores.stability > 70 ? 'var(--color-positive)' : 'var(--color-negative)' }}>{scores.stability}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>STABILITY</div>
                </div>
                <div className="text-center">
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-info)' }}>{scores.growth}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>GROWTH</div>
                </div>
                <div className="text-center">
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-warning)' }}>{scores.resilience}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>RESILIENCE</div>
                </div>
            </div>

            {/* Actionable Advice */}
            <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>STRATEGIC GUIDANCE</h4>
                <textarea
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    placeholder="Leave a strategic note for the client..."
                    style={{
                        width: '100%', height: '80px', background: 'var(--bg-dark)',
                        border: '1px solid var(--border-subtle)', color: 'var(--text-primary)',
                        fontSize: '0.85rem', padding: '0.5rem', borderRadius: 'var(--radius-md)'
                    }}
                />
                <button
                    className="btn btn-primary w-full mt-sm"
                    onClick={handleAddNote}
                    style={{ background: 'var(--color-secondary)', fontSize: '0.8rem' }}
                >
                    ATTACH GUIDANCE NOTE
                </button>
            </div>

            {/* System Flags */}
            <div>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>DETECTED SIGNALS</h4>
                <div className="flex flex-col gap-sm">
                    {state.totalIncome === 0 && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--signal-red)', display: 'flex', gap: '0.5rem' }}>
                            <span>⚠️</span> No capital source detected.
                        </div>
                    )}
                    {state.tasks.length > 0 && scores.growth < 20 && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--signal-amber)', display: 'flex', gap: '0.5rem' }}>
                            <span>📊</span> Low growth allocation ({scores.growth}%).
                        </div>
                    )}
                    {state.tasks.length === 0 && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '0.5rem' }}>
                            <span>ℹ️</span> Awaiting client input...
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
