import React from 'react';

// Hardcoded for Phase 1 MVP - "Standard Profile"
const STRATEGY_DEFAULTS = {
    survival: 50,
    lifestyle: 30,
    growth: 20
};

export default function BucketsConfig() {
    return (
        <div className="card holo-card" style={{ maxWidth: '800px', margin: '2rem auto' }}>
            <div className="card-header">
                <h2 className="card-title">Strategy Configuration</h2>
                <span className="badge badge-warning">Profile: Balanced</span>
            </div>

            <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', padding: 0 }}>
                {/* SURVIVAL */}
                <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid var(--signal-green)', borderRadius: 'var(--radius-md)' }}>
                    <h4 style={{ color: 'var(--signal-green)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Survival</h4>
                    <div style={{ fontSize: '2rem', fontFamily: 'var(--font-mono)', fontWeight: 'bold', margin: '0.5rem 0' }}>{STRATEGY_DEFAULTS.survival}%</div>
                    <p style={{ fontSize: '0.75rem' }}>Non-negotiable life support (Rent, Food, Utils).</p>
                </div>

                {/* LIFESTYLE */}
                <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid var(--signal-blue)', borderRadius: 'var(--radius-md)' }}>
                    <h4 style={{ color: 'var(--signal-blue)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Lifestyle</h4>
                    <div style={{ fontSize: '2rem', fontFamily: 'var(--font-mono)', fontWeight: 'bold', margin: '0.5rem 0' }}>{STRATEGY_DEFAULTS.lifestyle}%</div>
                    <p style={{ fontSize: '0.75rem' }}>Flexible spending and quality of life.</p>
                </div>

                {/* GROWTH */}
                <div style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid var(--signal-amber)', borderRadius: 'var(--radius-md)' }}>
                    <h4 style={{ color: 'var(--signal-amber)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Growth</h4>
                    <div style={{ fontSize: '2rem', fontFamily: 'var(--font-mono)', fontWeight: 'bold', margin: '0.5rem 0' }}>{STRATEGY_DEFAULTS.growth}%</div>
                    <p style={{ fontSize: '0.75rem' }}>Future safety and wealth building.</p>
                </div>
            </div>

            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <button className="btn btn-secondary" style={{ fontSize: '0.75rem' }}>ADJUST PARAMETERS (LOCKED IN PHASE 1)</button>
            </div>
        </div>
    );
}
