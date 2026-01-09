import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlanProvider } from '../contexts/PlanContext';
import IncomeEntry from '../components/SmartPlan/IncomeEntry';
import BucketsConfig from '../components/SmartPlan/BucketsConfig';
import TaskAllocator from '../components/SmartPlan/TaskAllocator';
import ConsequenceSimulator from '../components/SmartPlan/ConsequenceSimulator';
import CoachModeToggle from '../components/SmartPlan/CoachModeToggle';
import CoachDashboard from '../components/SmartPlan/CoachDashboard';
import GuidanceContainer from '../components/SmartPlan/GuidanceContainer';
import OnboardingModal from '../components/SmartPlan/OnboardingModal';
import FuturisticBackground from '../components/SmartPlan/FuturisticBackground';

import ErrorBoundary from '../components/common/ErrorBoundary';

export default function SmartPlanPage() {
    const navigate = useNavigate();
    const [isCoachMode, setIsCoachMode] = useState(false);

    return (
        <ErrorBoundary>
            <PlanProvider>
                <div className="container" style={{ padding: '2rem 0', position: 'relative' }}>
                    <FuturisticBackground />
                    <div className="scanline-overlay" />
                    <OnboardingModal />

                    {/* Back Navigation */}
                    <button
                        onClick={() => navigate('/dashboard')}
                        style={{
                            position: 'absolute',
                            top: '1rem',
                            left: '1rem',
                            background: 'transparent',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-secondary)',
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.8rem',
                            zIndex: 10
                        }}
                        className="hover:text-primary hover:border-primary transition-all"
                    >
                        <span>←</span> EXIT COMMAND
                    </button>

                    <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
                        <h1 style={{ marginBottom: '0.5rem' }}>COMMAND CENTER</h1>
                        <p style={{ color: 'var(--text-secondary)' }}>PROTOCOL: FINANCIAL_ALLOCATION_V1</p>
                    </div>

                    <GuidanceContainer />

                    <div style={{ filter: isCoachMode ? 'blur(2px) grayscale(0.5)' : 'none', transition: 'filter 0.3s' }}>
                        <IncomeEntry />
                        <BucketsConfig />
                        <TaskAllocator />

                        {/* This div was not explicitly mentioned to be uncommented, keeping it as is based on the provided diff. */}
                        <div style={{ margin: '4rem 0', borderTop: '1px solid var(--border-subtle)' }} />

                        <ConsequenceSimulator />
                    </div>

                    <CoachModeToggle isCoachMode={isCoachMode} setIsCoachMode={setIsCoachMode} />
                    {isCoachMode && <CoachDashboard />}
                </div>
            </PlanProvider>
        </ErrorBoundary>
    );
}
