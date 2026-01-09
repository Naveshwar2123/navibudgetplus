import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';

export default function RiskRadar({ scores }) {
    const data = [
        { subject: 'Stability', A: scores.stability, fullMark: 100 },
        { subject: 'Growth', A: scores.growth, fullMark: 100 },
        { subject: 'Resilience', A: scores.resilience, fullMark: 100 },
        { subject: 'Flexibility', A: 50, fullMark: 100 }, // Mock metric for now
        { subject: 'Cash Flow', A: scores.stability > 80 ? 90 : 40, fullMark: 100 },
    ];

    return (
        <div style={{ width: '100%', height: '300px', position: 'relative' }}>
            {/* Overlay Grid Effect */}
            <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                background: 'radial-gradient(circle at center, transparent 0%, rgba(16, 185, 129, 0.05) 70%)',
                pointerEvents: 'none'
            }} />

            <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
                    <PolarGrid stroke="var(--border-subtle)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                    <Radar
                        name="Risk Profile"
                        dataKey="A"
                        stroke="var(--color-primary)"
                        fill="var(--color-primary)"
                        fillOpacity={0.3}
                    />
                </RadarChart>
            </ResponsiveContainer>
            <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '-10px' }}>
                STRUCTURAL INTEGRITY
            </div>
        </div>
    );
}
