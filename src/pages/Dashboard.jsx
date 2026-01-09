import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatCurrency } from '../utils/calculations';

// Components
import SalaryOverview from '../components/SalaryOverview';
import ActionPanel from '../components/ActionPanel';
import FinancialStats from '../components/FinancialStats';
import ActivityInsights from '../components/ActivityInsights';
import ExpenseManager from '../components/ExpenseManager';
import InvestmentPlanner from '../components/InvestmentPlanner';
import GoalTracker from '../components/GoalTracker';
import MoneyBuckets from '../components/MoneyBuckets';
import HealthIndex from '../components/HealthIndex';
import SalaryChart from '../components/Charts/SalaryChart';
import InvestmentChart from '../components/Charts/InvestmentChart';
import Personalization from '../components/Personalization';
import Modal from '../components/common/Modal';
import OnboardingTour from '../components/OnboardingTour/OnboardingTour';
import MoneyDistributor from '../components/SmartMoney/MoneyDistributor';
import TaskEstimator from '../components/SmartMoney/TaskEstimator';

import './Dashboard.css';

function Dashboard() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { data, loading } = useFinance();
    const { toggleTheme, isDark } = useTheme();

    const [activeModal, setActiveModal] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');

    if (loading || !data) {
        return (
            <div className="dashboard-loading">
                <div className="loading-spinner"></div>
                <p>Loading your financial data...</p>
            </div>
        );
    }

    const tabs = [
        { id: 'overview', label: 'Overview', icon: '📊' },
        { id: 'expenses', label: 'Expenses', icon: '💸' },
        { id: 'investments', label: 'Investments', icon: '📈' },
        { id: 'goals', label: 'Goals', icon: '🎯' },
        { id: 'buckets', label: 'Buckets', icon: '🪣' },
        { id: 'smart', label: 'Smart Plan', icon: '🧠' },
    ];

    const openModal = (modalType) => setActiveModal(modalType);
    const closeModal = () => setActiveModal(null);

    return (
        <div className="dashboard">
            {/* Header */}
            <header className="dashboard-header">
                <div className="header-left">
                    <div className="logo-mini">
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    <h1>NaviBudget+</h1>
                </div>

                <div className="header-right">
                    <button
                        className="icon-btn"
                        onClick={toggleTheme}
                        title={isDark ? 'Light Mode' : 'Dark Mode'}
                    >
                        {isDark ? '☀️' : '🌙'}
                    </button>
                    <button
                        className="icon-btn"
                        onClick={() => openModal('settings')}
                        title="Settings"
                    >
                        ⚙️
                    </button>
                    <div className="user-menu">
                        <span className="user-name">{user?.username}</span>
                        <button className="btn btn-secondary btn-sm" onClick={logout}>
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            {/* Tab Navigation */}
            <nav className="dashboard-nav">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        <span className="tab-icon">{tab.icon}</span>
                        <span className="tab-label">{tab.label}</span>
                    </button>
                ))}
            </nav>

            {/* Main Content */}
            <main className="dashboard-main">
                {activeTab === 'overview' && (
                    <div key="overview" className="dashboard-grid animate-slide-up">
                        {/* Left Column */}
                        <div className="grid-col-left">
                            <SalaryOverview />
                            <ActionPanel onAction={openModal} />
                            <FinancialStats />
                        </div>

                        {/* Center Column */}
                        <div className="grid-col-center">
                            <SalaryChart />
                            <HealthIndex />
                        </div>

                        {/* Right Column */}
                        <div className="grid-col-right">
                            <ActivityInsights />
                        </div>
                    </div>
                )}

                {activeTab === 'expenses' && (
                    <div key="expenses" className="tab-content animate-slide-up">
                        <ExpenseManager />
                    </div>
                )}

                {activeTab === 'investments' && (
                    <div key="investments" className="tab-content animate-slide-up">
                        <InvestmentPlanner />
                        <InvestmentChart />
                    </div>
                )}

                {activeTab === 'goals' && (
                    <div key="goals" className="tab-content animate-slide-up">
                        <GoalTracker />
                    </div>
                )}

                {activeTab === 'buckets' && (
                    <div key="buckets" className="tab-content animate-slide-up">
                        <MoneyBuckets />
                    </div>
                )}

                {activeTab === 'smart' && (
                    <div key="smart" className="tab-content animate-slide-up" style={{ textAlign: 'center', padding: '4rem' }}>
                        <h2 style={{ marginBottom: '1rem' }}>Advanced Decision Protocol</h2>
                        <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
                            Enter the Command Center to perform deep architectural planning and simulation.
                        </p>
                        <button onClick={() => navigate('/plan')} className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.2rem' }}>
                            LAUNCH COMMAND CENTER 🚀
                        </button>
                    </div>
                )}
            </main>

            {/* Modals */}
            {activeModal === 'settings' && (
                <Modal title="Settings" onClose={closeModal}>
                    <Personalization />
                </Modal>
            )}

            <OnboardingTour />
        </div>
    );
}

export default Dashboard;
