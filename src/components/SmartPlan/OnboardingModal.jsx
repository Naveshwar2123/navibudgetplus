import React, { useState, useEffect } from 'react';
import { db } from '../../db/db';

export default function OnboardingModal({ onComplete }) {
    const [step, setStep] = useState(0);
    const [profile, setProfile] = useState({ name: '', strategy: 'Balanced' });
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Check if profile exists
        async function checkProfile() {
            try {
                if (!db.userProfile) return; // DB safeguards
                const count = await db.userProfile.count();
                if (count === 0) {
                    setIsVisible(true);
                }
            } catch (error) {
                console.warn("Onboarding Check Failed", error);
                // Fail safe: don't show modal if DB errors
            }
        }
        checkProfile();
    }, []);

    const handleSave = async () => {
        if (!profile.name) return;
        await db.userProfile.add(profile);
        setIsVisible(false);
        if (onComplete) onComplete();
    };

    if (!isVisible) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)',
            zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
            <div className="card animate-scale-in" style={{ maxWidth: '500px', width: '90%', border: '1px solid var(--color-primary)' }}>
                <div className="text-center mb-lg">
                    <h2 style={{ fontSize: '1.5rem', color: 'var(--color-primary)', marginBottom: '0.5rem' }}>WELCOME TO COMMAND</h2>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Initialize your financial operating system.</p>
                </div>

                {step === 0 && (
                    <div className="flex flex-col gap-md">
                        <label>Identify Agent</label>
                        <input
                            value={profile.name}
                            onChange={e => setProfile({ ...profile, name: e.target.value })}
                            placeholder="Enter your name"
                            autoFocus
                        />
                        <button className="btn btn-primary mt-md" disabled={!profile.name} onClick={() => setStep(1)}>
                            PROCEED
                        </button>
                    </div>
                )}

                {step === 1 && (
                    <div className="flex flex-col gap-md">
                        <label>Select Strategic Doctrine</label>
                        <div className="flex flex-col gap-sm">
                            {['Conservative', 'Balanced', 'Growth-Aggressive'].map(s => (
                                <button
                                    key={s}
                                    onClick={() => setProfile({ ...profile, strategy: s })}
                                    style={{
                                        padding: '1rem',
                                        background: profile.strategy === s ? 'rgba(16, 185, 129, 0.2)' : 'var(--bg-dark)',
                                        border: `1px solid ${profile.strategy === s ? 'var(--color-positive)' : 'var(--border-subtle)'}`,
                                        color: profile.strategy === s ? 'var(--color-positive)' : 'var(--text-secondary)',
                                        textAlign: 'left',
                                        borderRadius: 'var(--radius-md)',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <div style={{ fontWeight: 'bold' }}>{s}</div>
                                    <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>
                                        {s === 'Conservative' ? 'Prioritize stability and emergency reserves.' :
                                            s === 'Growth-Aggressive' ? 'Maximize investment velocity tailored for high risk.' :
                                                'Standard allocation for sustainable lifestyle.'}
                                    </div>
                                </button>
                            ))}
                        </div>
                        <button className="btn btn-primary mt-md" onClick={handleSave}>
                            INITIALIZE SYSTEM 🚀
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
