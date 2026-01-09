import { useAuth } from '../contexts/AuthContext';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatCurrency } from '../utils/calculations';
import './SalaryOverview.css';

function SalaryOverview() {
    const { user } = useAuth();
    const { monthlySalary, availableBalance, totalFixedExpenses, totalVariableExpenses } = useFinance();
    const { currency } = useTheme();

    const usedAmount = totalFixedExpenses + totalVariableExpenses;
    const usedPercentage = monthlySalary > 0 ? (usedAmount / monthlySalary) * 100 : 0;

    return (
        <div className="salary-overview card">
            <div className="salary-header">
                <div className="user-greeting">
                    <span className="greeting-text">Welcome back,</span>
                    <span className="user-name">{user?.username}</span>
                </div>
                <span className="salary-type-badge">
                    {user?.salaryType === 'yearly' ? 'Annual' : 'Monthly'}
                </span>
            </div>

            <div className="salary-main">
                <div className="salary-amount">
                    <span className="amount-label">Monthly Salary</span>
                    <span className="amount-value">{formatCurrency(monthlySalary, currency)}</span>
                </div>

                <div className="salary-divider"></div>

                <div className="available-balance">
                    <span className="balance-label">Available Balance</span>
                    <span className={`balance-value ${availableBalance < 0 ? 'negative' : 'positive'}`}>
                        {formatCurrency(availableBalance, currency)}
                    </span>
                </div>
            </div>

            {/* Usage Progress Bar */}
            <div className="salary-usage">
                <div className="usage-header">
                    <span>Monthly Usage</span>
                    <span className="usage-percentage">{usedPercentage.toFixed(1)}%</span>
                </div>
                <div className="progress-bar">
                    <div
                        className="progress-bar-fill"
                        style={{
                            width: `${Math.min(100, usedPercentage)}%`,
                            background: usedPercentage > 90
                                ? 'var(--color-negative)'
                                : usedPercentage > 70
                                    ? 'var(--color-warning)'
                                    : 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-secondary) 100%)'
                        }}
                    ></div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="salary-quick-stats">
                <div className="quick-stat">
                    <span className="stat-icon">🔒</span>
                    <div className="stat-info">
                        <span className="stat-value negative">{formatCurrency(totalFixedExpenses, currency)}</span>
                        <span className="stat-label">Fixed</span>
                    </div>
                </div>
                <div className="quick-stat">
                    <span className="stat-icon">💳</span>
                    <div className="stat-info">
                        <span className="stat-value negative">{formatCurrency(totalVariableExpenses, currency)}</span>
                        <span className="stat-label">Variable</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SalaryOverview;
