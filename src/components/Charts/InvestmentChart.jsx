import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart } from 'recharts';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import { formatCurrency, generateInvestmentChartData } from '../../utils/calculations';
import './Charts.css';

function InvestmentChart() {
    const { data } = useFinance();
    const { currency } = useTheme();

    // Get the first investment for demonstration, or aggregate all
    const investments = data?.investments || [];

    if (investments.length === 0) {
        return (
            <div className="chart-card card">
                <h3>Investment Growth Projection</h3>
                <p className="chart-empty">Create an investment plan to see growth projection</p>
            </div>
        );
    }

    // Aggregate all investments for chart
    const totalMonthly = investments.reduce((sum, inv) => sum + inv.monthlyAmount, 0);
    const avgDuration = Math.round(investments.reduce((sum, inv) => sum + inv.duration, 0) / investments.length);

    // Use medium risk for aggregate projection
    const chartData = generateInvestmentChartData(totalMonthly, avgDuration, 'medium');

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="chart-tooltip">
                    <p className="tooltip-label">{label}</p>
                    <p className="tooltip-invested">Invested: {formatCurrency(payload[0]?.value || 0, currency)}</p>
                    <p className="tooltip-value">Value: {formatCurrency(payload[1]?.value || 0, currency)}</p>
                    <p className="tooltip-returns">
                        Returns: {formatCurrency((payload[1]?.value || 0) - (payload[0]?.value || 0), currency)}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="chart-card card">
            <div className="chart-header">
                <h3>Investment Growth Projection</h3>
                <span className="chart-subtitle">
                    {formatCurrency(totalMonthly, currency)}/month • {avgDuration} years
                </span>
            </div>

            <div className="chart-container line-container">
                <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis
                            dataKey="year"
                            stroke="rgba(255,255,255,0.5)"
                            fontSize={12}
                        />
                        <YAxis
                            stroke="rgba(255,255,255,0.5)"
                            fontSize={12}
                            tickFormatter={(value) => `${currency}${(value / 100000).toFixed(0)}L`}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Area
                            type="monotone"
                            dataKey="invested"
                            name="Total Invested"
                            stroke="#3b82f6"
                            fillOpacity={1}
                            fill="url(#colorInvested)"
                            strokeWidth={2}
                        />
                        <Area
                            type="monotone"
                            dataKey="value"
                            name="Projected Value"
                            stroke="#10b981"
                            fillOpacity={1}
                            fill="url(#colorValue)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Summary Stats */}
            <div className="chart-summary">
                <div className="summary-stat">
                    <span className="stat-label">Total Invested</span>
                    <span className="stat-value invested">
                        {formatCurrency(chartData[chartData.length - 1]?.invested || 0, currency)}
                    </span>
                </div>
                <div className="summary-stat">
                    <span className="stat-label">Projected Value</span>
                    <span className="stat-value projected">
                        {formatCurrency(chartData[chartData.length - 1]?.value || 0, currency)}
                    </span>
                </div>
                <div className="summary-stat">
                    <span className="stat-label">Est. Returns</span>
                    <span className="stat-value returns">
                        +{formatCurrency((chartData[chartData.length - 1]?.value || 0) - (chartData[chartData.length - 1]?.invested || 0), currency)}
                    </span>
                </div>
            </div>
        </div>
    );
}

export default InvestmentChart;
