import { useState } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatCurrency, calculateInvestmentGrowth, generateInvestmentChartData } from '../utils/calculations';
import './InvestmentPlanner.css';

function InvestmentPlanner() {
    const { data, addInvestment, removeInvestment, totalInvestments, monthlySalary } = useFinance();
    const { currency } = useTheme();

    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        monthlyAmount: '',
        riskLevel: 'medium',
        duration: 5
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.name.trim() || !formData.monthlyAmount || parseFloat(formData.monthlyAmount) <= 0) {
            return;
        }

        const projection = calculateInvestmentGrowth(
            parseFloat(formData.monthlyAmount),
            formData.duration,
            formData.riskLevel
        );

        addInvestment({
            name: formData.name.trim(),
            monthlyAmount: parseFloat(formData.monthlyAmount),
            riskLevel: formData.riskLevel,
            duration: formData.duration,
            projection
        });

        setFormData({ name: '', monthlyAmount: '', riskLevel: 'medium', duration: 5 });
        setShowForm(false);
    };

    const getRiskColor = (risk) => {
        switch (risk) {
            case 'low': return 'positive';
            case 'medium': return 'warning';
            case 'high': return 'negative';
            default: return 'primary';
        }
    };

    const getRiskLabel = (risk) => {
        switch (risk) {
            case 'low': return '~6% p.a.';
            case 'medium': return '~10% p.a.';
            case 'high': return '~14% p.a.';
            default: return '';
        }
    };

    return (
        <div className="investment-planner card">
            <div className="planner-header">
                <div className="header-info">
                    <h2>Investment Planning</h2>
                    <p>Plan and track your investments for wealth building</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? 'Cancel' : '+ Add Investment'}
                </button>
            </div>

            {/* Summary */}
            <div className="investment-summary">
                <div className="summary-item">
                    <span className="summary-icon">📈</span>
                    <div className="summary-info">
                        <span className="summary-value">{formatCurrency(totalInvestments, currency)}</span>
                        <span className="summary-label">Monthly Investment</span>
                    </div>
                </div>
                <div className="summary-item">
                    <span className="summary-icon">📊</span>
                    <div className="summary-info">
                        <span className="summary-value">
                            {monthlySalary > 0 ? ((totalInvestments / monthlySalary) * 100).toFixed(1) : 0}%
                        </span>
                        <span className="summary-label">Investment Rate</span>
                    </div>
                </div>
                <div className="summary-item">
                    <span className="summary-icon">🎯</span>
                    <div className="summary-info">
                        <span className="summary-value">{data?.investments?.length || 0}</span>
                        <span className="summary-label">Active Plans</span>
                    </div>
                </div>
            </div>

            {/* Add Form */}
            {showForm && (
                <form className="investment-form" onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Investment Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g., SIP Mutual Fund"
                                autoFocus
                            />
                        </div>
                        <div className="form-group">
                            <label>Monthly Amount ({currency})</label>
                            <input
                                type="number"
                                value={formData.monthlyAmount}
                                onChange={(e) => setFormData({ ...formData, monthlyAmount: e.target.value })}
                                placeholder="5000"
                                min="0"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Risk Level</label>
                            <div className="risk-selector">
                                {['low', 'medium', 'high'].map(risk => (
                                    <button
                                        key={risk}
                                        type="button"
                                        className={`risk-btn risk-${risk} ${formData.riskLevel === risk ? 'active' : ''}`}
                                        onClick={() => setFormData({ ...formData, riskLevel: risk })}
                                    >
                                        <span className="risk-label">{risk}</span>
                                        <span className="risk-return">{getRiskLabel(risk)}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Duration: {formData.duration} years</label>
                            <input
                                type="range"
                                value={formData.duration}
                                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                                min="1"
                                max="30"
                                step="1"
                            />
                            <div className="range-labels">
                                <span>1 yr</span>
                                <span>30 yrs</span>
                            </div>
                        </div>
                    </div>

                    {/* Preview */}
                    {formData.monthlyAmount && parseFloat(formData.monthlyAmount) > 0 && (
                        <div className="projection-preview">
                            {(() => {
                                const preview = calculateInvestmentGrowth(
                                    parseFloat(formData.monthlyAmount),
                                    formData.duration,
                                    formData.riskLevel
                                );
                                return (
                                    <>
                                        <div className="preview-item">
                                            <span className="preview-label">Total Invested</span>
                                            <span className="preview-value">{formatCurrency(preview.totalInvested, currency)}</span>
                                        </div>
                                        <div className="preview-item positive">
                                            <span className="preview-label">Est. Returns</span>
                                            <span className="preview-value">{formatCurrency(preview.estimatedReturns, currency)}</span>
                                        </div>
                                        <div className="preview-item highlight">
                                            <span className="preview-label">Future Value</span>
                                            <span className="preview-value">{formatCurrency(preview.futureValue, currency)}</span>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                    )}

                    <div className="form-actions">
                        <button type="submit" className="btn btn-primary">Create Investment Plan</button>
                    </div>
                </form>
            )}

            {/* Investment List */}
            <div className="investment-list">
                {data?.investments?.length > 0 ? (
                    data.investments.map((investment) => (
                        <div key={investment.id} className="investment-item">
                            <div className="investment-main">
                                <div className="investment-header">
                                    <span className="investment-name">{investment.name}</span>
                                    <span className={`risk-badge risk-${investment.riskLevel}`}>
                                        {investment.riskLevel} risk
                                    </span>
                                </div>
                                <div className="investment-details">
                                    <span className="detail">
                                        {formatCurrency(investment.monthlyAmount, currency)}/month
                                    </span>
                                    <span className="detail-separator">•</span>
                                    <span className="detail">{investment.duration} years</span>
                                </div>
                            </div>
                            <div className="investment-projection">
                                <span className="projection-label">Projected Value</span>
                                <span className="projection-value positive">
                                    {formatCurrency(investment.projection?.futureValue || 0, currency)}
                                </span>
                            </div>
                            <button
                                className="delete-btn"
                                onClick={() => removeInvestment(investment.id)}
                            >
                                🗑️
                            </button>
                        </div>
                    ))
                ) : (
                    <div className="no-investments">
                        <span className="no-investments-icon">📈</span>
                        <span>No investment plans yet</span>
                        <span className="no-investments-hint">Start building wealth by creating an investment plan</span>
                    </div>
                )}
            </div>

            <div className="investment-disclaimer">
                <p>⚠️ Projections are estimates based on historical averages. Actual returns may vary. This is for planning purposes only.</p>
            </div>
        </div>
    );
}

export default InvestmentPlanner;
