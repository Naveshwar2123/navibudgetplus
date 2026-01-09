import React, { useState } from 'react';
import { usePlan } from '../../contexts/PlanContext';

export default function IncomeEntry() {
    const { state, dispatch } = usePlan();
    // Local state for the input before committing
    const [inputValue, setInputValue] = useState(state.totalIncome || '');

    const [success, setSuccess] = useState(false);

    const handleChange = (e) => {
        setInputValue(e.target.value);
        if (success) setSuccess(false);
    };

    const handleCommit = () => {
        if (!inputValue || isNaN(inputValue)) return;
        dispatch({ type: 'SET_INCOME', payload: inputValue });
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
    };

    return (
        <div className="card holo-card" style={{ maxWidth: '600px', margin: '0 auto', border: success ? '1px solid var(--signal-green)' : '1px solid var(--border-primary)', transition: 'border 0.3s' }}>
            <div className="card-header">
                <h2 className="card-title">Initiate Protocol</h2>
                <span className={`badge ${success ? 'badge-positive' : 'badge-info'}`}>
                    {success ? 'SIGNAL LOCKED' : 'Step 1'}
                </span>
            </div>

            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                Enter total available capital for this cycle.
                Include checking balance, pending income, and liquid cash.
            </p>

            <div className="flex flex-col gap-md">
                <label htmlFor="income-input" style={{ fontSize: '0.85rem', letterSpacing: '1px', textTransform: 'uppercase' }}>
                    Total Signal Strength ($)
                </label>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <input
                        id="income-input"
                        type="number"
                        value={inputValue}
                        onChange={handleChange}
                        placeholder="0.00"
                        style={{
                            fontSize: '2rem',
                            fontFamily: 'var(--font-mono)',
                            background: success ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-input)',
                            border: success ? '1px solid var(--signal-green)' : '1px solid var(--border-sharp)',
                            color: success ? 'var(--signal-green)' : 'var(--text-primary)',
                            padding: '1rem',
                            transition: 'all 0.3s'
                        }}
                    />
                    <button
                        className="btn btn-primary"
                        onClick={handleCommit}
                        disabled={!inputValue}
                        style={{ height: '100%', padding: '0 2rem' }}
                    >
                        {success ? 'SECURED' : 'CONFIRM'}
                    </button>
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem', opacity: success ? 0 : 1 }}>
                    * This establishes the boundary for the simulation.
                </div>
            </div>
        </div>
    );
}
