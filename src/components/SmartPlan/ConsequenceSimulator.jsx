import React, { useState, useMemo } from 'react';
import { usePlan } from '../../contexts/PlanContext';
import { runSimulation } from '../../utils/simulationEngine';
import ScenarioControls from './ScenarioControls';
import RiskRadar from './RiskRadar';
import AnimatedNumber from './AnimatedNumber';

export default function ConsequenceSimulator() {
    const { state } = usePlan();
    const [scenarios, setScenarios] = useState({
        incomeShock: false,
        expenseSpike: false,
        inflation: false
    });

    const { projection, crashMonth, scores } = useMemo(() => {
        return runSimulation(state, scenarios);
    }, [state, scenarios]);

    return (
        <div className="card holo-card" style={{ maxWidth: '1000px', margin: '2rem auto', border: '1px solid var(--border-highlight)' }}>
            <div className="card-header">
                <h2 className="card-title">Consequence Simulator</h2>
                <span className={`badge ${crashMonth ? 'badge-negative' : 'badge-positive'}`}>
                    {crashMonth ? `CRITICAL FAILURE DETECTED` : 'SYSTEM STABLE'}
                </span>
            </div>

            <div className="dashboard-grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '2rem', padding: 0 }}>
                {/* Left Col: Controls & Projection List */}
                <div>
                    <ScenarioControls scenarios={scenarios} setScenarios={setScenarios} />

                    <div style={{ background: 'var(--bg-dark)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                        {projection.map((p, idx) => (
                            <div key={idx} style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                padding: '0.75rem 1rem',
                                borderBottom: '1px solid var(--border-secondary)',
                                background: p.survived ? 'transparent' : 'rgba(239, 68, 68, 0.1)'
                            }}>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <span style={{ color: 'var(--text-secondary)', width: '80px' }}>{p.month}</span>
                                    <span style={{ color: p.survived ? 'var(--text-primary)' : 'var(--signal-red)' }}>
                                        {p.survived ? 'Operational' : 'INSOLVENT'}
                                    </span>
                                </div>
                                <div style={{ fontFamily: 'var(--font-mono)' }}>
                                    <span style={{ color: 'var(--signal-green)' }}>+$<AnimatedNumber value={p.income} /></span>
                                    <span style={{ margin: '0 0.5rem', color: 'var(--text-muted)' }}>/</span>
                                    <span style={{ color: 'var(--text-secondary)' }}>-$<AnimatedNumber value={p.expenses} /></span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {crashMonth && (
                        <div style={{
                            marginTop: '1rem',
                            padding: '1rem',
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid var(--signal-red)',
                            color: 'var(--signal-red)',
                            borderRadius: 'var(--radius-md)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem'
                        }}>
                            <span style={{ fontSize: '1.5rem' }}>⚠️</span>
                            <div>
                                <strong>LIQUIDITY FAILURE IN {crashMonth.toUpperCase()}</strong>
                                <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Current plan cannot sustain selected scenario parameters. Immediate structural adjustment required.</div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Col: Radar */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <RiskRadar scores={scores} />
                </div>
            </div>
        </div>
    );
}
