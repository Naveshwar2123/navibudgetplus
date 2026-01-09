import React from 'react';

export default function ScenarioControls({ scenarios, setScenarios }) {
    const toggle = (key) => {
        setScenarios(prev => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Stress Test Parameters
            </h4>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                    className={`btn ${scenarios.incomeShock ? 'btn-danger glitch-active' : 'btn-secondary'}`}
                    onClick={() => toggle('incomeShock')}
                    style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                >
                    {scenarios.incomeShock ? '⚠️ INCOME SHOCK (-20%)' : 'Test: Income Shock'}
                </button>

                <button
                    className={`btn ${scenarios.expenseSpike ? 'btn-danger glitch-active' : 'btn-secondary'}`}
                    onClick={() => toggle('expenseSpike')}
                    style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                >
                    {scenarios.expenseSpike ? '⚠️ SUDDEN COST (+$500)' : 'Test: Sudden Cost'}
                </button>

                <button
                    className={`btn ${scenarios.inflation ? 'btn-danger glitch-active' : 'btn-secondary'}`}
                    onClick={() => toggle('inflation')}
                    style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                >
                    {scenarios.inflation ? '⚠️ INFLATION SPIKE' : 'Test: Inflation'}
                </button>
            </div>
        </div>
    );
}
