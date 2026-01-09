import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import { formatCurrency } from '../../utils/calculations';
import './Charts.css';

function SalaryChart() {
    const { salaryBreakdown, monthlySalary } = useFinance();
    const { currency } = useTheme();

    if (!salaryBreakdown || monthlySalary === 0) {
        return (
            <div className="chart-card card">
                <h3>Salary Distribution</h3>
                <p className="chart-empty">Add expenses and investments to see distribution</p>
            </div>
        );
    }

    const data = [
        { name: 'Fixed Expenses', value: salaryBreakdown.fixedExpenses.amount, color: '#f59e0b' },
        { name: 'Variable Expenses', value: salaryBreakdown.variableExpenses.amount, color: '#ef4444' },
        { name: 'Investments', value: salaryBreakdown.investments.amount, color: '#10b981' },
        { name: 'Savings', value: salaryBreakdown.savings.amount, color: '#3b82f6' },
        { name: 'Available', value: Math.max(0, salaryBreakdown.free.amount), color: '#00d4aa' }
    ].filter(item => item.value > 0);

    const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
        if (percent < 0.05) return null;
        const RADIAN = Math.PI / 180;
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * RADIAN);
        const y = cy + radius * Math.sin(-midAngle * RADIAN);

        return (
            <text
                x={x}
                y={y}
                fill="white"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={12}
                fontWeight={600}
            >
                {`${(percent * 100).toFixed(0)}%`}
            </text>
        );
    };

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="chart-tooltip">
                    <p className="tooltip-label">{data.name}</p>
                    <p className="tooltip-value">{formatCurrency(data.value, currency)}</p>
                    <p className="tooltip-percent">{((data.value / monthlySalary) * 100).toFixed(1)}% of salary</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="chart-card card">
            <h3>Salary Distribution</h3>
            <div className="chart-container pie-container">
                <ResponsiveContainer width="100%" height={280}>
                    <RePieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={renderCustomLabel}
                            outerRadius={100}
                            innerRadius={40}
                            dataKey="value"
                            animationBegin={0}
                            animationDuration={800}
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend
                            layout="horizontal"
                            align="center"
                            verticalAlign="bottom"
                            wrapperStyle={{ paddingTop: 20 }}
                        />
                    </RePieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default SalaryChart;
