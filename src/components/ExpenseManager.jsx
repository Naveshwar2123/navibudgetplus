import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatCurrency } from '../utils/calculations';
import './ExpenseManager.css';

function ExpenseManager() {
    const {
        data,
        addFixedExpense,
        removeFixedExpense,
        addVariableExpense,
        removeVariableExpense,
        totalFixedExpenses,
        totalVariableExpenses,
        monthlySalary
    } = useFinance();
    const { currency } = useTheme();

    const [activeTab, setActiveTab] = useState('fixed');
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        amount: '',
        category: 'other'
    });

    const categories = [
        { id: 'housing', label: 'Housing/Rent', icon: '🏠' },
        { id: 'utilities', label: 'Utilities', icon: '💡' },
        { id: 'transport', label: 'Transport', icon: '🚗' },
        { id: 'food', label: 'Food & Dining', icon: '🍔' },
        { id: 'health', label: 'Health & Fitness', icon: '💪' },
        { id: 'entertainment', label: 'Entertainment', icon: '🎬' },
        { id: 'shopping', label: 'Shopping', icon: '🛍️' },
        { id: 'subscriptions', label: 'Subscriptions', icon: '📱' },
        { id: 'other', label: 'Other', icon: '📝' }
    ];

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.name.trim() || !formData.amount || parseFloat(formData.amount) <= 0) {
            return;
        }

        const expense = {
            name: formData.name.trim(),
            amount: parseFloat(formData.amount),
            category: formData.category
        };

        if (activeTab === 'fixed') {
            addFixedExpense(expense);
        } else {
            addVariableExpense(expense);
        }

        setFormData({ name: '', amount: '', category: 'other' });
        setShowForm(false);
    };

    const handleDelete = (expenseId) => {
        if (activeTab === 'fixed') {
            removeFixedExpense(expenseId);
        } else {
            removeVariableExpense(expenseId);
        }
    };

    const expenses = activeTab === 'fixed'
        ? data?.expenses?.fixed || []
        : data?.expenses?.variable || [];

    const getCategoryInfo = (catId) => categories.find(c => c.id === catId) || categories[categories.length - 1];

    // Chart Data Preparation
    const chartData = useMemo(() => {
        if (!expenses.length) return [];

        const aggregated = expenses.reduce((acc, curr) => {
            const cat = curr.category;
            acc[cat] = (acc[cat] || 0) + curr.amount;
            return acc;
        }, {});

        return Object.entries(aggregated).map(([catId, amount]) => {
            const catInfo = getCategoryInfo(catId);
            return {
                name: catInfo.label,
                shortName: catInfo.label.split(' ')[0], // shorter name for x-axis
                amount: amount,
                color: activeTab === 'fixed' ? '#f59e0b' : '#ef4444'
            };
        }).sort((a, b) => b.amount - a.amount);
    }, [expenses, activeTab]);

    return (
        <div className="expense-manager card">
            <div className="manager-header">
                <div className="header-info">
                    <h2>Expense Management</h2>
                    <p>Track your fixed and variable expenses</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? 'Cancel' : '+ Add Expense'}
                </button>
            </div>

            {/* Summary Cards */}
            <div className="expense-summary">
                <div className="summary-card summary-fixed">
                    <div className="summary-icon">🔒</div>
                    <div className="summary-info">
                        <span className="summary-label">Fixed Monthly</span>
                        <span className="summary-value">{formatCurrency(totalFixedExpenses, currency)}</span>
                        <span className="summary-percent">
                            {monthlySalary > 0 ? ((totalFixedExpenses / monthlySalary) * 100).toFixed(1) : 0}% of salary
                        </span>
                    </div>
                </div>
                <div className="summary-card summary-variable">
                    <div className="summary-icon">💳</div>
                    <div className="summary-info">
                        <span className="summary-label">Variable This Month</span>
                        <span className="summary-value">{formatCurrency(totalVariableExpenses, currency)}</span>
                        <span className="summary-percent">
                            {monthlySalary > 0 ? ((totalVariableExpenses / monthlySalary) * 100).toFixed(1) : 0}% of salary
                        </span>
                    </div>
                </div>
            </div>



            {/* Expense Chart */}
            {
                expenses.length > 0 && (
                    <div className="expense-chart-container" style={{ height: '200px', marginBottom: '2rem' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                                <XAxis
                                    dataKey="shortName"
                                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                                    formatter={(value) => formatCurrency(value, currency)}
                                />
                                <Bar dataKey="amount" radius={[4, 4, 4, 4]} barSize={40}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8 + (index * 0.05)} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )
            }

            {/* Add Form */}
            {
                showForm && (
                    <form className="expense-form" onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Expense Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g., Gym membership"
                                    autoFocus
                                />
                            </div>
                            <div className="form-group">
                                <label>Amount ({currency})</label>
                                <input
                                    type="number"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    placeholder="0"
                                    min="0"
                                    step="1"
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Category</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                >
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.icon} {cat.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group form-actions">
                                <button type="submit" className="btn btn-primary">
                                    Add {activeTab === 'fixed' ? 'Fixed' : 'Variable'} Expense
                                </button>
                            </div>
                        </div>
                    </form>
                )
            }

            {/* Tab Navigation */}
            <div className="expense-tabs">
                <button
                    className={`tab-btn ${activeTab === 'fixed' ? 'active' : ''}`}
                    onClick={() => setActiveTab('fixed')}
                >
                    🔒 Fixed ({data?.expenses?.fixed?.length || 0})
                </button>
                <button
                    className={`tab-btn ${activeTab === 'variable' ? 'active' : ''}`}
                    onClick={() => setActiveTab('variable')}
                >
                    💳 Variable ({data?.expenses?.variable?.length || 0})
                </button>
            </div>

            {/* Expense List */}
            <div className="expense-list">
                {expenses.length > 0 ? (
                    expenses.map((expense) => {
                        const category = getCategoryInfo(expense.category);
                        return (
                            <div key={expense.id} className="expense-item">
                                <div className="expense-icon">{category.icon}</div>
                                <div className="expense-details">
                                    <span className="expense-name">{expense.name}</span>
                                    <span className="expense-category">{category.label}</span>
                                </div>
                                <span className="expense-amount">
                                    {formatCurrency(expense.amount, currency)}
                                </span>
                                <button
                                    className="delete-btn"
                                    onClick={() => handleDelete(expense.id)}
                                    title="Delete expense"
                                >
                                    🗑️
                                </button>
                            </div>
                        );
                    })
                ) : (
                    <div className="no-expenses">
                        <span className="no-expenses-icon">📋</span>
                        <span>No {activeTab} expenses yet</span>
                        <span className="no-expenses-hint">Click "Add Expense" to get started</span>
                    </div>
                )}
            </div>
        </div >
    );
}

export default ExpenseManager;
