import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { formatCurrency } from '../../utils/calculations';
import './SmartMoney.css';

// Weights for "Smart" Calculation
const CATEGORY_WEIGHTS = {
    Need: 2.5,
    Goal: 1.5,
    Investment: 1.2,
    Want: 0.5
};

const FLEXIBILITY_SCORES = {
    Fixed: 1.5,
    Adjustable: 1.0,
    Optional: 0.2
};

const COLORS = ['#14b8a6', '#6366f1', '#f43f5e', '#f59e0b', '#10b981', '#3b82f6'];

function MoneyDistributor() {
    const { currency } = useTheme();
    const [totalAmount, setTotalAmount] = useState('');

    // Expanded Task State
    const [tasks, setTasks] = useState([
        { id: 1, name: '', importance: 50, urgency: 50, category: 'Need', flexibility: 'Adjustable', targetAmount: '', expanded: true }
    ]);

    const [distribution, setDistribution] = useState(null);
    const [realityCheck, setRealityCheck] = useState(null);
    const [opportunityCosts, setOpportunityCosts] = useState([]);

    // Simulation & Versioning
    const [isSimulating, setIsSimulating] = useState(false);
    const [simulatedDrop, setSimulatedDrop] = useState(0);
    const [savedPlans, setSavedPlans] = useState([]);
    const [currentPlanName, setCurrentPlanName] = useState('');

    const addTask = () => {
        setTasks([...tasks, { id: Date.now(), name: '', importance: 50, urgency: 50, category: 'Need', flexibility: 'Adjustable', targetAmount: '', expanded: true }]);
    };

    const removeTask = (id) => {
        setTasks(tasks.filter(t => t.id !== id));
    };

    const updateTask = (id, field, value) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, [field]: value } : t));
    };

    const toggleTaskExpansion = (id) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, expanded: !t.expanded } : t));
    };

    const savePlan = () => {
        if (!currentPlanName.trim()) return;
        const newPlan = {
            id: Date.now(),
            name: currentPlanName,
            totalAmount,
            tasks: JSON.parse(JSON.stringify(tasks))
        };
        setSavedPlans([...savedPlans, newPlan]);
        setCurrentPlanName('');
    };

    const loadPlan = (planId) => {
        const plan = savedPlans.find(p => p.id === Number(planId));
        if (plan) {
            setTotalAmount(plan.totalAmount);
            setTasks(plan.tasks);
        }
    };

    const calculateDistribution = () => {
        if (!totalAmount || Number(totalAmount) <= 0) {
            setDistribution(null);
            setRealityCheck(null);
            setOpportunityCosts([]);
            return;
        }

        let availableMoney = Number(totalAmount);
        if (isSimulating && simulatedDrop > 0) {
            availableMoney = availableMoney * (1 - (simulatedDrop / 100));
        }

        const tasksWithScores = tasks.map(task => {
            if (!task.name.trim()) return null;

            const priorityScore = ((task.importance * 0.6) + (task.urgency * 0.4)) / 33;
            const cWeight = CATEGORY_WEIGHTS[task.category];
            const fWeight = FLEXIBILITY_SCORES[task.flexibility];

            let finalWeight = cWeight * fWeight;
            if (isSimulating && task.flexibility === 'Fixed') finalWeight *= 2;

            const rawScore = priorityScore * finalWeight;

            let reason = [];
            if (task.category === 'Need') reason.push("Essential category baseline.");
            if (task.flexibility === 'Fixed') reason.push("Fixed cost status protected this.");
            if (task.importance > 80) reason.push("High importance boosted allocation.");
            if (task.category === 'Want' && isSimulating) reason.push("Discretionary spending cut due to simulation.");

            return {
                ...task,
                score: rawScore,
                reason: reason.join(' ') || "Standard allocation based on balanced factors."
            };
        }).filter(Boolean);

        if (tasksWithScores.length === 0) {
            setDistribution(null);
            setOpportunityCosts([]);
            return;
        }

        const totalScore = tasksWithScores.reduce((acc, t) => acc + t.score, 0);

        const allocated = tasksWithScores.map(task => {
            const share = task.score / totalScore;
            const amount = share * availableMoney;
            return {
                ...task,
                value: Number(amount.toFixed(2)),
                formattedAmount: formatCurrency(amount, currency),
                percentage: Math.round(share * 100),
                isCut: isSimulating && share < 0.05
            };
        });

        allocated.sort((a, b) => b.value - a.value);
        setDistribution(allocated);

        // Reality Check
        const totalNeeds = allocated.filter(t => t.category === 'Need').reduce((acc, t) => acc + t.value, 0);
        const needsPercentage = (totalNeeds / availableMoney) * 100;

        // Opportunity Cost Calculation
        // Compare "Goal" completion times relative to a hypothetical "Best Case" (if Wants were removed)
        const activeGoals = allocated.filter(t => t.category === 'Goal' && t.targetAmount);
        const wantsCost = allocated.filter(t => t.category === 'Want').reduce((acc, t) => acc + t.value, 0);

        let costs = [];
        if (wantsCost > 0 && activeGoals.length > 0) {
            // Assuming the wants cost could be distributed to goals proportionally
            const totalGoalScore = activeGoals.reduce((acc, t) => acc + t.score, 0);

            activeGoals.forEach(goal => {
                const currentMonthly = goal.value;
                if (currentMonthly <= 0) return;

                const currentMonths = Math.ceil(goal.targetAmount / currentMonthly);

                // Potential boosted amount
                const shareOfWants = (goal.score / totalGoalScore) * wantsCost;
                const potentialMonthly = currentMonthly + shareOfWants;
                const potentialMonths = Math.ceil(goal.targetAmount / potentialMonthly);

                const delay = currentMonths - potentialMonths;
                if (delay > 0) {
                    costs.push({
                        goalName: goal.name,
                        delayMonths: delay,
                        wantsImpact: formatCurrency(shareOfWants, currency)
                    });
                }
            });
        }
        setOpportunityCosts(costs);

        // Status Logic
        let status = 'Healthy';
        let message = 'Your plan looks balanced.';
        let color = 'positive';

        if (needsPercentage > 90) {
            status = 'CRITICAL';
            message = `Danger Zone! ${Math.round(needsPercentage)}% goes to Needs using available funds.`;
            color = 'negative';
        } else if (needsPercentage > 80) {
            status = 'Risky';
            message = `High Fixed Costs! ${Math.round(needsPercentage)}% goes to Needs.`;
            color = 'negative';
        } else if (needsPercentage > 50) {
            status = 'Moderate';
            message = 'Balanced, but keep an eye on discretionary spending.';
            color = 'warning';
        }

        if (isSimulating) {
            message = `Simulation Active: Operating with ${100 - simulatedDrop}% of income. Status: ${status}`;
        }

        setRealityCheck({
            status,
            message,
            color,
            needsPercentage: Math.round(needsPercentage),
            available: availableMoney
        });
    };

    useEffect(() => {
        if (totalAmount && tasks.some(t => t.name)) {
            const timeout = setTimeout(calculateDistribution, 500);
            return () => clearTimeout(timeout);
        }
    }, [totalAmount, tasks, isSimulating, simulatedDrop]);

    return (
        <div className="card animate-fade-in">
            <div className="card-header">
                <div>
                    <h3 className="card-title">Intelligent Financial Advisor</h3>
                    <p className="card-subtitle">AI-driven monthly budget allocation based on your priorities.</p>
                </div>
                <div className="badge badge-primary">Advisor Mode 🧠</div>
            </div>

            <div className="smart-money-container">
                {/* PLAN VERSIONING HEADER */}
                <div className="flex justify-end gap-2 mb-2">
                    <select className="bg-transparent border border-white/10 rounded px-2 text-xs" onChange={(e) => loadPlan(e.target.value)}>
                        <option value="">Load Saved Plan...</option>
                        {savedPlans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <div className="flex">
                        <input
                            type="text"
                            placeholder="Plan Name"
                            className="bg-black/20 border border-white/10 rounded-l px-2 text-xs w-24"
                            value={currentPlanName}
                            onChange={(e) => setCurrentPlanName(e.target.value)}
                        />
                        <button className="bg-primary text-white text-xs px-2 rounded-r hover:bg-primary-dark" onClick={savePlan}>Save</button>
                    </div>
                </div>

                {/* TOTAL AMOUNT INPUT */}
                <div className="input-group">
                    <label>Total Available Money</label>
                    <div className="amount-input-wrapper">
                        <span className="currency-symbol">{currency === 'INR' ? '₹' : '$'}</span>
                        <input
                            type="number"
                            className="amount-input"
                            value={totalAmount}
                            onChange={(e) => setTotalAmount(e.target.value)}
                            placeholder="e.g. 50000"
                        />
                    </div>
                </div>

                {/* TASK INPUTS */}
                <div className="tasks-container">
                    <label className="mb-md">Tasks & Priorities</label>

                    {tasks.map((task) => (
                        <div key={task.id} className="task-wrapper">
                            <div className="task-input-row advisor-row">
                                <div className="flex-1">
                                    <input
                                        type="text"
                                        placeholder="Task Name (e.g. Rent)"
                                        value={task.name}
                                        onChange={(e) => updateTask(task.id, 'name', e.target.value)}
                                        className="w-full"
                                    />
                                </div>
                                <select
                                    value={task.category}
                                    onChange={(e) => updateTask(task.id, 'category', e.target.value)}
                                    className="category-select"
                                >
                                    <option value="Need">🏠 Must Have (Need)</option>
                                    <option value="Goal">🎯 Future Goal</option>
                                    <option value="Investment">📈 Investment (Grow)</option>
                                    <option value="Want">🍿 Nice to Have (Want)</option>
                                </select>
                                <button
                                    className="btn-icon"
                                    onClick={() => removeTask(task.id)}
                                    title="Remove Task"
                                >
                                    ✕
                                </button>
                                <button
                                    className="btn-icon btn-expand"
                                    onClick={() => toggleTaskExpansion(task.id)}
                                    title="Adjust Details"
                                >
                                    {task.expanded ? '▲' : '▼'}
                                </button>
                            </div>

                            {/* ADVANCED SLIDERS & OPTIONS */}
                            {task.expanded && (
                                <div className="sliders-container">
                                    <div className="slider-group">
                                        <div className="slider-label">
                                            <span>Importance</span>
                                            <span className="slider-val">{task.importance}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0" max="100"
                                            value={task.importance}
                                            onChange={(e) => updateTask(task.id, 'importance', Number(e.target.value))}
                                            className="slider slider-importance"
                                        />
                                    </div>
                                    <div className="slider-group">
                                        <div className="slider-label">
                                            <span>Urgency</span>
                                            <span className="slider-val">{task.urgency}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0" max="100"
                                            value={task.urgency}
                                            onChange={(e) => updateTask(task.id, 'urgency', Number(e.target.value))}
                                            className="slider slider-urgency"
                                        />
                                    </div>

                                    {/* Flexibility & Target */}
                                    <div className="col-span-2 mt-4 border-t border-white/10 pt-4 flex items-center justify-between flex-wrap gap-2">
                                        <div className="flex gap-2">
                                            {['Fixed', 'Adjustable', 'Optional'].map(opt => (
                                                <button
                                                    key={opt}
                                                    className={`px-3 py-1 text-xs rounded-full border transition-all ${task.flexibility === opt
                                                            ? 'bg-primary text-white border-primary'
                                                            : 'bg-transparent text-tertiary border-white/10 hover:border-white/30'
                                                        }`}
                                                    onClick={() => updateTask(task.id, 'flexibility', opt)}
                                                >
                                                    {opt === 'Fixed' ? '🔒 Fixed' : opt === 'Adjustable' ? '⚖️ Adjustable' : '✂️ Optional'}
                                                </button>
                                            ))}
                                        </div>

                                        {/* Goal Target Input */}
                                        {task.category === 'Goal' && (
                                            <div className="flex items-center gap-2">
                                                <span className="text-secondary text-xs">Target:</span>
                                                <input
                                                    type="number"
                                                    placeholder="Goal Amount"
                                                    value={task.targetAmount}
                                                    onChange={(e) => updateTask(task.id, 'targetAmount', e.target.value)}
                                                    className="bg-black/20 border border-white/10 rounded px-2 py-1 text-xs w-24"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}

                    <button className="btn btn-outline add-task-btn" onClick={addTask}>
                        + Add Another Task
                    </button>
                </div>

                {/* CONSEQUENCE SIMULATOR TOGGLE */}
                <div className="simulator-panel mt-xl p-4 rounded-lg bg-black/20 border border-white/5">
                    <div className="flex justify-between items-center mb-4 cursor-pointer" onClick={() => setIsSimulating(!isSimulating)}>
                        <h4 className="text-md font-semibold text-secondary flex items-center gap-2">
                            🧪 Consequence Simulator (Stress Test)
                            <span className={`text-xs px-2 py-0.5 rounded border ${isSimulating ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : 'text-gray-500 border-transparent'}`}>
                                {isSimulating ? 'Active' : 'Off'}
                            </span>
                        </h4>
                        <span className="text-xl text-secondary">{isSimulating ? '▲' : '▼'}</span>
                    </div>

                    {isSimulating && (
                        <div className="animate-fade-in space-y-4">
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-secondary">Simulate Income Drop</span>
                                    <span className="text-negative font-bold">-{simulatedDrop}%</span>
                                </div>
                                <input
                                    type="range"
                                    min="0" max="50" step="5"
                                    value={simulatedDrop}
                                    onChange={(e) => setSimulatedDrop(Number(e.target.value))}
                                    className="slider slider-urgency w-full"
                                    style={{ '--color-primary': '#ef4444' }}
                                />
                                <p className="text-xs text-secondary mt-1">
                                    Simulate a pay cut or job loss scenario to see what survives.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* RESULTS */}
                {distribution && distribution.length > 0 ? (
                    <div className="distribution-results">

                        {/* REALITY CHECK CARD */}
                        <div className={`reality-check-card border-${realityCheck.color} transition-all duration-300`}>
                            <div className="reality-header">
                                <h4>Reality Check {isSimulating && <span className="text-sm font-normal text-secondary">(Simulation)</span>}</h4>
                                <span className={`badge badge-${realityCheck.color}`}>{realityCheck.status}</span>
                            </div>
                            <p className="reality-msg">{realityCheck.message}</p>

                            {/* OPPORTUNITY COSTS */}
                            {opportunityCosts.length > 0 && !isSimulating && (
                                <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-md">
                                    <h5 className="text-xs font-bold text-yellow-500 mb-2 uppercase tracking-wider">⚠️ Opportunity Cost analysis</h5>
                                    {opportunityCosts.map((cost, idx) => (
                                        <div key={idx} className="text-sm text-yellow-200/80 mb-1 last:mb-0">
                                            Current spending habits delay <strong>{cost.goalName}</strong> by <strong className="text-yellow-100">{cost.delayMonths} months</strong>.
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="flex gap-4">
                                <div className="reality-stat">
                                    <span>Fixed Needs Usage:</span>
                                    <strong>{realityCheck.needsPercentage}%</strong>
                                </div>
                                {isSimulating && (
                                    <div className="reality-stat">
                                        <span>Simulated Funds:</span>
                                        <strong className="text-negative">{formatCurrency(realityCheck.available, currency)}</strong>
                                    </div>
                                )}
                            </div>
                        </div>

                        <h4 className="card-title mb-lg mt-xl">Recommended Allocation</h4>

                        <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            {/* PIE CHART */}
                            <div className="chart-container">
                                <h5 className="text-center mb-md text-secondary">Distribution Ratio</h5>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={distribution}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {distribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.isCut ? '#ef4444' : COLORS[index % COLORS.length]} opacity={entry.isCut ? 0.3 : 1} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                                            formatter={(value) => formatCurrency(value, currency)}
                                        />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            {/* EXPLANATION PANEL */}
                            <div className="explanation-panel">
                                <h5 className="panel-title">💡 Advisor Insights</h5>
                                <div className="explanation-list">
                                    {distribution.map((item, index) => (
                                        <div key={item.id} className={`explanation-item ${item.isCut ? 'border-l-4 border-red-500 bg-red-500/10' : ''}`}>
                                            <div className="exp-header" style={{ color: item.isCut ? '#ef4444' : COLORS[index % COLORS.length] }}>
                                                <div className="flex items-center gap-2">
                                                    <strong>{item.name}</strong>
                                                    {item.isCut && <span className="text-[10px] bg-red-500/20 text-red-500 px-1 rounded">AT RISK</span>}
                                                </div>
                                                <span>{item.percentage}% ({item.formattedAmount})</span>
                                            </div>
                                            <p className="exp-text opacity-80">{item.reason}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="empty-state">
                        <p className="mb-sm">Enter a total amount and priorities to get AI advice. ✨</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default MoneyDistributor;
