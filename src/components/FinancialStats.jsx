import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatCurrency, formatPercentage } from '../utils/calculations';
import './FinancialStats.css';

function FinancialStats() {
    const {
        monthlySalary,
        totalFixedExpenses,
        totalVariableExpenses,
        totalInvestments,
        salaryBreakdown
    } = useFinance();
    const { currency } = useTheme();

    const totalExpenses = totalFixedExpenses + totalVariableExpenses;
    const savingsRate = monthlySalary > 0
        ? ((monthlySalary - totalExpenses - totalInvestments) / monthlySalary) * 100
        : 0;

    const stats = [
        {
            label: 'Monthly Income',
            value: formatCurrency(monthlySalary, currency),
            icon: '💰',
            color: 'positive'
        },
        {
            label: 'Total Expenses',
            value: formatCurrency(totalExpenses, currency),
            subtext: formatPercentage((totalExpenses / monthlySalary) * 100 || 0) + ' of salary',
            icon: '💸',
            color: 'negative'
        },
        {
            label: 'Investment Allocation',
            value: formatCurrency(totalInvestments, currency),
            subtext: formatPercentage((totalInvestments / monthlySalary) * 100 || 0) + ' of salary',
            icon: '📈',
            color: 'primary'
        },
        {
            label: 'Savings Rate',
            value: formatPercentage(savingsRate),
            subtext: savingsRate >= 20 ? 'Great!' : savingsRate >= 10 ? 'Good' : 'Needs improvement',
            icon: '🏦',
            color: savingsRate >= 20 ? 'positive' : savingsRate >= 10 ? 'warning' : 'negative'
        }
    ];

    return (
        <div className="financial-stats card">
            <h3 className="stats-title">Financial Summary</h3>
            <div className="stats-grid">
                {stats.map((stat, index) => (
                    <div key={index} className={`stat-item stat-${stat.color}`}>
                        <div className="stat-icon">{stat.icon}</div>
                        <div className="stat-content">
                            <span className="stat-label">{stat.label}</span>
                            <span className="stat-value">{stat.value}</span>
                            {stat.subtext && <span className="stat-subtext">{stat.subtext}</span>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default FinancialStats;
