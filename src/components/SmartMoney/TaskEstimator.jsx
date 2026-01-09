import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { useFinance } from '../../contexts/FinanceContext';
import { formatCurrency } from '../../utils/calculations';
import { getEstimatedCost } from '../../utils/TaskCostDatabase';
import './SmartMoney.css'; // Reusing styles

function TaskEstimator() {
    const { currency } = useTheme();
    // We can check against actual salary if available
    const { monthlySalary } = useFinance();

    const [tasks, setTasks] = useState([
        { id: 1, name: '', frequency: 'Monthly', duration: 1, manualCost: '' }
    ]);
    const [estimation, setEstimation] = useState(null);

    const addTask = () => {
        setTasks([...tasks, { id: Date.now(), name: '', frequency: 'Monthly', duration: 1, manualCost: '' }]);
    };

    const removeTask = (id) => {
        setTasks(tasks.filter(t => t.id !== id));
    };

    const updateTask = (id, field, value) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, [field]: value } : t));
    };

    const calculateEstimation = () => {
        let totalCost = 0;

        const calculatedTasks = tasks.map(task => {
            if (!task.name.trim()) return null;

            let unitCost = 0;
            let isEstimated = false;

            if (task.manualCost) {
                unitCost = Number(task.manualCost);
            } else {
                unitCost = getEstimatedCost(task.name);
                if (unitCost > 0) isEstimated = true;
            }

            // If still 0, we can't calculate
            if (unitCost === 0 && !task.manualCost) return null;

            let finalTaskCost = 0;
            if (task.frequency === 'One-time') {
                finalTaskCost = unitCost;
            } else {
                // Monthly * Duration
                finalTaskCost = unitCost * Number(task.duration);
            }

            totalCost += finalTaskCost;

            return {
                ...task,
                unitCost,
                totalTaskCost: finalTaskCost,
                isEstimated
            };
        }).filter(Boolean);

        if (calculatedTasks.length === 0) {
            setEstimation(null);
            return;
        }

        setEstimation({
            total: totalCost,
            breakdown: calculatedTasks
        });
    };

    const handleEstimate = () => {
        calculateEstimation();
    };

    const getStatusColor = (total) => {
        if (monthlySalary > 0) {
            if (total > monthlySalary) return 'negative';
            if (total > monthlySalary * 0.8) return 'warning';
        }
        return 'positive'; // Default logic if no salary set or well within limits
    }

    return (
        <div className="card animate-fade-in delay-100">
            <div className="card-header">
                <div>
                    <h3 className="card-title">Reverse Budget Estimator</h3>
                    <p className="card-subtitle">List your tasks, and we'll estimate the cost.</p>
                </div>
                <div className="badge badge-secondary">Feature 2</div>
            </div>

            <div className="smart-money-container">

                {/* TASK INPUTS */}
                <div className="tasks-container">
                    <div className="task-list-header" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr auto' }}>
                        <span>Expense Name</span>
                        <span>How Often?</span>
                        <span>Duration (Months)</span>
                        <span>Cost (Optional)</span>
                        <span>Action</span>
                    </div>

                    {tasks.map((task) => (
                        <div key={task.id} className="task-input-row" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr auto' }}>
                            <input
                                type="text"
                                placeholder="Ex. Gym, Netflix, Trip"
                                value={task.name}
                                onChange={(e) => updateTask(task.id, 'name', e.target.value)}
                            />
                            <select
                                value={task.frequency}
                                onChange={(e) => updateTask(task.id, 'frequency', e.target.value)}
                            >
                                <option value="Monthly">Monthly 📅</option>
                                <option value="One-time">One-time ⚡</option>
                            </select>

                            {/* Duration only matters for monthly */}
                            {task.frequency === 'Monthly' ? (
                                <input
                                    type="number"
                                    min="1"
                                    value={task.duration}
                                    onChange={(e) => updateTask(task.id, 'duration', e.target.value)}
                                />
                            ) : (
                                <input type="text" disabled value="-" style={{ textAlign: 'center', opacity: 0.5 }} />
                            )}

                            <input
                                type="number"
                                placeholder="Auto"
                                value={task.manualCost}
                                onChange={(e) => updateTask(task.id, 'manualCost', e.target.value)}
                                title="Leave empty to use database estimate"
                            />

                            <button
                                className="btn-icon"
                                onClick={() => removeTask(task.id)}
                            >
                                ✕
                            </button>
                        </div>
                    ))}

                    <button className="btn btn-outline add-task-btn" onClick={addTask}>
                        + Add Another Item
                    </button>

                    <div className="action-row mt-lg">
                        <button className="btn btn-primary btn-glow btn-block" onClick={handleEstimate}>
                            Generate Estimate & Graph 🚀
                        </button>
                    </div>
                </div>

                {/* RESULTS */}
                {estimation && (
                    <div className="distribution-results">
                        <div className="flex justify-between items-center mb-lg">
                            <h4 className="card-title">Estimated Requirement</h4>
                            <div className={`text-right ${getStatusColor(estimation.total) === 'negative' ? 'animate-pulse' : ''}`}>
                                <span className="text-secondary text-sm block">Total Needed</span>
                                <span className={`text-2xl font-bold text-${getStatusColor(estimation.total)}`}>
                                    {formatCurrency(estimation.total, currency)}
                                </span>
                            </div>
                        </div>

                        {monthlySalary > 0 && estimation.total > monthlySalary && (
                            <div className="p-4 mb-6 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 text-sm flex items-center gap-2">
                                ⚠️ Warning: This exceeds your monthly salary of {formatCurrency(monthlySalary, currency)}!
                            </div>
                        )}

                        <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr', gap: '2rem' }}>
                            {/* BAR CHART */}
                            <div className="chart-container" style={{ height: '250px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={estimation.breakdown} layout="vertical" margin={{ left: 20 }}>
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#94a3b8' }} />
                                        <Tooltip
                                            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                                            formatter={(value) => formatCurrency(value, currency)}
                                        />
                                        <Bar dataKey="totalTaskCost" radius={[0, 4, 4, 0]}>
                                            {estimation.breakdown.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.isEstimated ? '#818cf8' : '#34d399'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default TaskEstimator;
