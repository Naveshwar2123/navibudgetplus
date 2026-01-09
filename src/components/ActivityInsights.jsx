import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatCurrency } from '../utils/calculations';
// import { BarChart, Bar, Tooltip, ResponsiveContainer } from 'recharts';
import './ActivityInsights.css';

function ActivityInsights() {
    const { data, forecast, healthIndex, monthlySalary } = useFinance();
    const { currency } = useTheme();

    const recentHistory = data?.history?.slice(-5).reverse() || [];

    // Generate warnings based on financial status
    const warnings = [];

    if (healthIndex && healthIndex.score < 50) {
        warnings.push({
            type: 'warning',
            message: 'Your financial health needs attention'
        });
    }

    if (forecast && forecast.trend === 'increasing') {
        warnings.push({
            type: 'caution',
            message: `Expenses trending up by ${formatCurrency(forecast.trendAmount, currency)}/month`
        });
    }

    const getActivityIcon = (type) => {
        switch (type) {
            case 'add_fixed_expense': return '📌';
            case 'add_variable_expense': return '💳';
            case 'add_investment': return '📈';
            case 'add_goal': return '🎯';
            case 'lock_money': return '🔐';
            default: return '📝';
        }
    };

    const getActivityLabel = (type) => {
        switch (type) {
            case 'add_fixed_expense': return 'Fixed Expense';
            case 'add_variable_expense': return 'Expense';
            case 'add_investment': return 'Investment';
            case 'add_goal': return 'Goal';
            case 'lock_money': return 'Locked';
            default: return 'Activity';
        }
    };

    const formatTimeAgo = (timestamp) => {
        const diff = Date.now() - new Date(timestamp).getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    return (
        <div className="activity-insights card">
            <h3 className="insights-title">Activity & Insights</h3>

            {/* Warnings Section */}
            {warnings.length > 0 && (
                <div className="warnings-section animate-fade-in">
                    {warnings.map((warning, index) => (
                        <div key={index} className={`warning-item warning-${warning.type}`}>
                            <span className="warning-icon">⚠️</span>
                            <span>{warning.message}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Forecast Section */}
            {forecast && (
                <div className="forecast-section animate-slide-up">
                    <div className="forecast-header">
                        <span className="forecast-icon">🔮</span>
                        <span className="forecast-title">Expense Forecast</span>
                    </div>
                    <div className="forecast-content">
                        <span className="forecast-value">
                            {formatCurrency(forecast.predicted, currency)}
                        </span>
                        <span className="forecast-label">Predicted next month</span>
                        <span className={`forecast-trend trend-${forecast.trend}`}>
                            {forecast.trend === 'increasing' ? '↗️' : forecast.trend === 'decreasing' ? '↘️' : '→'}
                            {' '}{forecast.trend}
                        </span>
                    </div>
                </div>
            )}

            {/* Activity Chart */}
            {/* <div className="chart-section" style={{ height: '150px', marginTop: '1rem', marginBottom: '1rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={recentHistory.map(h => ({ name: h.type, amount: h.amount || 0 })).reverse()}>
                        <Bar dataKey="amount" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                        <Tooltip
                            contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-primary)', color: 'var(--text-primary)' }}
                            cursor={{ fill: 'transparent' }}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div> */}

            {/* Recent Activity */}
            <div className="activity-section animate-slide-up delay-100">
                <h4 className="section-title">Recent Activity</h4>
                {recentHistory.length > 0 ? (
                    <div className="activity-list">
                        {recentHistory.map((activity, index) => (
                            <div key={index} className="activity-item">
                                <span className="activity-icon">{getActivityIcon(activity.type)}</span>
                                <div className="activity-details">
                                    <span className="activity-name">
                                        {activity.name || activity.category || getActivityLabel(activity.type)}
                                    </span>
                                    <span className="activity-time">{formatTimeAgo(activity.timestamp)}</span>
                                </div>
                                {activity.amount && (
                                    <span className="activity-amount">
                                        {formatCurrency(activity.amount, currency)}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="no-activity">
                        <span>No recent activity</span>
                        <span className="no-activity-hint">Start by adding expenses or investments</span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ActivityInsights;
