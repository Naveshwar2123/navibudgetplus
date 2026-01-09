import { useState } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatCurrency, calculateGoalTimeline } from '../utils/calculations';
import './GoalTracker.css';

function GoalTracker() {
    const { data, addGoal, updateGoalProgress, removeGoal, monthlySalary, availableBalance } = useFinance();
    const { currency } = useTheme();

    const [showForm, setShowForm] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState(null);
    const [contributionAmount, setContributionAmount] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        targetAmount: '',
        monthlyContribution: '',
        icon: '🎯'
    });

    const goalIcons = ['🎯', '🚗', '💻', '✈️', '🏠', '📱', '🎓', '💍', '🏦', '🎁'];

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.name.trim() || !formData.targetAmount || !formData.monthlyContribution) {
            return;
        }

        addGoal({
            name: formData.name.trim(),
            targetAmount: parseFloat(formData.targetAmount),
            monthlyContribution: parseFloat(formData.monthlyContribution),
            icon: formData.icon
        });

        setFormData({ name: '', targetAmount: '', monthlyContribution: '', icon: '🎯' });
        setShowForm(false);
    };

    const handleContribute = (goalId) => {
        if (!contributionAmount || parseFloat(contributionAmount) <= 0) return;

        updateGoalProgress(goalId, parseFloat(contributionAmount));
        setContributionAmount('');
        setSelectedGoal(null);
    };

    return (
        <div className="goal-tracker card">
            <div className="tracker-header">
                <div className="header-info">
                    <h2>Goal-Based Planning</h2>
                    <p>Track your savings goals and stay motivated</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? 'Cancel' : '+ Create Goal'}
                </button>
            </div>

            {/* Add Form */}
            {showForm && (
                <form className="goal-form" onSubmit={handleSubmit}>
                    <div className="icon-selector">
                        {goalIcons.map(icon => (
                            <button
                                key={icon}
                                type="button"
                                className={`icon-btn ${formData.icon === icon ? 'active' : ''}`}
                                onClick={() => setFormData({ ...formData, icon })}
                            >
                                {icon}
                            </button>
                        ))}
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Goal Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g., New Laptop"
                                autoFocus
                            />
                        </div>
                        <div className="form-group">
                            <label>Target Amount ({currency})</label>
                            <input
                                type="number"
                                value={formData.targetAmount}
                                onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                                placeholder="50000"
                                min="0"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Monthly Contribution ({currency})</label>
                            <input
                                type="number"
                                value={formData.monthlyContribution}
                                onChange={(e) => setFormData({ ...formData, monthlyContribution: e.target.value })}
                                placeholder="5000"
                                min="0"
                            />
                        </div>
                        <div className="form-group form-actions">
                            <button type="submit" className="btn btn-primary">Create Goal</button>
                        </div>
                    </div>

                    {/* Timeline Preview */}
                    {formData.targetAmount && formData.monthlyContribution && (
                        <div className="timeline-preview">
                            {(() => {
                                const timeline = calculateGoalTimeline(
                                    parseFloat(formData.targetAmount),
                                    0,
                                    parseFloat(formData.monthlyContribution)
                                );
                                return (
                                    <p>
                                        ⏱️ Estimated completion: <strong>{timeline.months} months</strong> ({timeline.years} years)
                                    </p>
                                );
                            })()}
                        </div>
                    )}
                </form>
            )}

            {/* Goals Grid */}
            <div className="goals-grid">
                {data?.goals?.length > 0 ? (
                    data.goals.map((goal) => {
                        const progress = (goal.currentAmount / goal.targetAmount) * 100;
                        const timeline = calculateGoalTimeline(
                            goal.targetAmount,
                            goal.currentAmount,
                            goal.monthlyContribution
                        );
                        const isCompleted = goal.currentAmount >= goal.targetAmount;

                        return (
                            <div key={goal.id} className={`goal-card ${isCompleted ? 'completed' : ''}`}>
                                <div className="goal-header">
                                    <span className="goal-icon">{goal.icon}</span>
                                    <button
                                        className="delete-btn"
                                        onClick={() => removeGoal(goal.id)}
                                    >
                                        🗑️
                                    </button>
                                </div>

                                <h4 className="goal-name">{goal.name}</h4>

                                <div className="goal-amounts">
                                    <span className="current">
                                        {formatCurrency(goal.currentAmount, currency)}
                                    </span>
                                    <span className="separator">/</span>
                                    <span className="target">
                                        {formatCurrency(goal.targetAmount, currency)}
                                    </span>
                                </div>

                                <div className="goal-progress">
                                    <div className="progress-bar">
                                        <div
                                            className="progress-bar-fill"
                                            style={{ width: `${Math.min(100, progress)}%` }}
                                        ></div>
                                    </div>
                                    <span className="progress-text">{progress.toFixed(1)}%</span>
                                </div>

                                {!isCompleted && (
                                    <>
                                        <div className="goal-timeline">
                                            <span>📅 {timeline.months} months left</span>
                                            <span>💰 {formatCurrency(goal.monthlyContribution, currency)}/mo</span>
                                        </div>

                                        {selectedGoal === goal.id ? (
                                            <div className="contribute-form">
                                                <input
                                                    type="number"
                                                    value={contributionAmount}
                                                    onChange={(e) => setContributionAmount(e.target.value)}
                                                    placeholder="Amount"
                                                    autoFocus
                                                />
                                                <button
                                                    className="btn btn-primary btn-sm"
                                                    onClick={() => handleContribute(goal.id)}
                                                >
                                                    Add
                                                </button>
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => setSelectedGoal(null)}
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                className="btn btn-outline w-full"
                                                onClick={() => setSelectedGoal(goal.id)}
                                            >
                                                + Add Contribution
                                            </button>
                                        )}
                                    </>
                                )}

                                {isCompleted && (
                                    <div className="goal-completed">
                                        🎉 Goal Achieved!
                                    </div>
                                )}
                            </div>
                        );
                    })
                ) : (
                    <div className="no-goals">
                        <span className="no-goals-icon">🎯</span>
                        <span>No goals created yet</span>
                        <span className="no-goals-hint">Create your first savings goal to get started</span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default GoalTracker;
