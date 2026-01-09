import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getAllUsersWithStats, deleteUser, addAdminNote, getAdminAuditLog } from '../utils/storage';
import { generateSystemInsights, simulateSystemState } from '../utils/adminAnalytics';
import {
    RiskBadge,
    BehaviorTags,
    InsightCard,
    AdminAlert,
    UserDetailDrawer
} from '../components/AdminComponents';
import {
    PieChart, Pie, Cell,
    BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#10b981', '#f59e0b', '#6366f1', '#ec4899']; // Emerald, Amber, Indigo, Pink

function AdminDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Core Data State
    const [originalUsers, setOriginalUsers] = useState([]); // Master copy
    const [users, setUsers] = useState([]); // Display copy (can be simulated)
    const [isLoading, setIsLoading] = useState(true);

    // Analytics State
    const [stats, setStats] = useState({
        totalUsers: 0,
        averageSavings: 0,
        totalIncome: 0,
        totalExpenses: 0,
        pieData: [],
        barData: []
    });
    const [insights, setInsights] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);

    // UI State
    const [selectedUser, setSelectedUser] = useState(null);
    const [simulation, setSimulation] = useState({ active: false, type: 'NONE', value: 0 });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setIsLoading(true);
        try {
            const allUsers = getAllUsersWithStats();
            const standardUsers = allUsers.filter(u => u.role !== 'admin');

            setOriginalUsers(standardUsers);
            setAuditLogs(getAdminAuditLog());
            processData(standardUsers);

        } catch (error) {
            console.error("Failed to load admin data", error);
        } finally {
            setIsLoading(false);
        }
    };

    const processData = (currentUsers) => {
        setUsers(currentUsers);

        // Calculate aggregated stats
        const totalIncome = currentUsers.reduce((acc, u) => acc + (u.stats.totalIncome || 0), 0);
        const totalExpenses = currentUsers.reduce((acc, u) => acc + (u.stats.totalExpenses || 0), 0);
        const totalSavings = currentUsers.reduce((acc, u) => acc + (u.stats.totalSavings || 0), 0);
        const totalInvestments = currentUsers.reduce((acc, u) => acc + (u.stats.totalInvestments || 0), 0);

        // Intelligent Insights
        const { insights: sysInsights, alerts: sysAlerts } = generateSystemInsights(currentUsers);
        setInsights(sysInsights);
        setAlerts(sysAlerts);

        // Pie Data
        let pieData = [
            { name: 'Savings', value: totalSavings },
            { name: 'Expenses', value: totalExpenses },
            { name: 'Investments', value: totalInvestments }
        ];

        if (pieData.every(d => d.value === 0)) {
            pieData = [{ name: 'No Data', value: 1 }];
        }

        // Bar Data: Top Spenders
        let barData = [...currentUsers]
            .sort((a, b) => b.stats.totalExpenses - a.stats.totalExpenses)
            .slice(0, 5)
            .map(u => ({
                name: u.username,
                Income: u.stats.totalIncome,
                Spending: u.stats.totalExpenses
            }));

        setStats({
            totalUsers: currentUsers.length,
            averageSavings: currentUsers.length ? (totalSavings / currentUsers.length) : 0,
            totalIncome,
            totalExpenses,
            pieData: pieData.filter(d => d.value > 0),
            barData: barData
        });
    };

    // --- Actions ---

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    const handleDeleteUser = (userId) => {
        if (window.confirm('Are you sure you want to permanently delete this user? This action cannot be undone.')) {
            const success = deleteUser(userId);
            if (success) loadData();
        }
    };

    const handleAddNote = (userId, note) => {
        const updatedNotes = addAdminNote(userId, note, user.username);
        // Update local state for immediate feedback in drawer
        if (selectedUser && selectedUser.id === userId) {
            setSelectedUser({ ...selectedUser, adminNotes: updatedNotes });
        }
        // Also update main list
        const updatedUsers = users.map(u => u.id === userId ? { ...u, adminNotes: updatedNotes } : u);
        setUsers(updatedUsers);
        setOriginalUsers(updatedUsers); // Assuming addAdminNote persists to storage, we update master copy too
    };

    // --- Simulation ---

    const runSimulation = (type, value) => {
        setSimulation({ active: true, type, value });
        const simulatedUsers = simulateSystemState(originalUsers, { type, value });
        processData(simulatedUsers); // Update UI with simulated data
    };

    const clearSimulation = () => {
        setSimulation({ active: false, type: 'NONE', value: 0 });
        processData(originalUsers); // Restore original data
    };

    return (
        <div className={`admin-dashboard ${simulation.active ? 'simulation-mode' : ''}`}>
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <h2>NaviBudget+</h2>
                    <span className="admin-badge-sm">ADMIN</span>
                </div>
                <nav className="admin-nav">
                    <a href="#" className="active">Overview</a>
                    <a href="#risk-radar"><span>Risk Radar</span></a>
                    <a href="#simulator"><span>Simulator</span></a>
                    <a href="#users"><span>User Base</span></a>
                </nav>
                <div className="admin-user-profile">
                    <div className="admin-avatar">A</div>
                    <div className="admin-info">
                        <p className="admin-name">{user?.username}</p>
                        <button onClick={handleLogout} className="admin-logout">Logout</button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="admin-content">
                <header className="admin-header">
                    <div>
                        <h1>Governance Dashboard</h1>
                        <p style={{ color: '#94a3b8' }}>
                            {simulation.active ? (
                                <span style={{ color: '#f59e0b' }}>⚠️ PREVIEW MODE: Simulation Active</span>
                            ) : (
                                "System-wide performance & risk monitoring"
                            )}
                        </p>
                    </div>
                    <div className="admin-date">
                        {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                </header>

                {isLoading ? (
                    <div className="loading-spinner"></div>
                ) : (
                    <>
                        {/* 1. Alerts Section */}
                        <AdminAlert alerts={alerts} />

                        {/* 2. Key Insights Grid */}
                        <div className="admin-stats-grid">
                            <div className="admin-stat-card">
                                <h3>Total Users</h3>
                                <div className="stat-value">{stats.totalUsers}</div>
                                <div className="stat-trend increasing">Active Accounts</div>
                            </div>

                            {/* Dynamic Insights from Analytics */}
                            {insights.map((insight, idx) => (
                                <InsightCard
                                    key={idx}
                                    title={insight.title}
                                    value={insight.value}
                                    status={insight.status}
                                    subtext={`Trend: ${insight.trend || 'Stable'}`}
                                />
                            ))}

                            <div className="admin-stat-card">
                                <h3>Avg Health Score</h3>
                                <div className="stat-value">
                                    {users.length ? (users.reduce((acc, u) => acc + u.stats.healthScore, 0) / users.length).toFixed(0) : 0}
                                </div>
                                <div className="stat-label">Global Wellness</div>
                            </div>
                        </div>

                        {/* 3. Simulation Controls */}
                        <section className="admin-section" id="simulator" style={{ border: simulation.active ? '1px solid #f59e0b' : '' }}>
                            <div className="section-header">
                                <h3>🔮 Future Simulator</h3>
                                {simulation.active && (
                                    <button className="btn-icon" onClick={clearSimulation} style={{ color: '#f59e0b' }}>
                                        Reset Simulation
                                    </button>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                <button className="btn-admin-action" onClick={() => runSimulation('INCOME_DROP', 0.20)}>
                                    Simulate 20% Income Drop
                                </button>
                                <button className="btn-admin-action" onClick={() => runSimulation('INFLATION', 0.15)}>
                                    Simulate 15% Inflation
                                </button>
                                <button className="btn-admin-action" onClick={() => runSimulation('MARKET_CRASH', 0.30)}>
                                    Simulate 30% Market Crash
                                </button>
                            </div>
                        </section>

                        {/* 4. Charts Section */}
                        <section className="charts-grid" id="analytics">
                            <div className="admin-section">
                                <div className="section-header">
                                    <h3>Capital Allocation</h3>
                                </div>
                                <div style={{ width: '100%', height: 300 }}>
                                    <ResponsiveContainer>
                                        <PieChart>
                                            <Pie
                                                data={stats.pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {stats.pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                                                formatter={(value) => `₹${value.toLocaleString()}`}
                                            />
                                            <Legend verticalAlign="bottom" height={36} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="admin-section">
                                <div className="section-header">
                                    <h3>Top Spenders vs Income</h3>
                                </div>
                                <div style={{ width: '100%', height: 300 }}>
                                    <ResponsiveContainer>
                                        <BarChart data={stats.barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                            <XAxis dataKey="name" stroke="#64748b" fontSize={12} tick={{ fill: '#94a3b8' }} />
                                            <YAxis stroke="#64748b" fontSize={12} tickFormatter={(val) => `₹${val / 1000}k`} tick={{ fill: '#94a3b8' }} />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                            />
                                            <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} name="Income" />
                                            <Bar dataKey="Spending" fill="#ef4444" radius={[4, 4, 0, 0]} name="Expenses" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </section>

                        {/* 5. User Database */}
                        <section className="admin-section" id="users">
                            <div className="section-header">
                                <h2>User Database</h2>
                                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Click row for detailed analysis</span>
                            </div>
                            <div className="table-responsive">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>User</th>
                                            <th>Risk Profile</th>
                                            <th>Behavior</th>
                                            <th>Income</th>
                                            <th>Health</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="text-center" style={{ padding: '40px' }}>
                                                    No users found
                                                </td>
                                            </tr>
                                        ) : (
                                            users.map(u => (
                                                <tr
                                                    key={u.id}
                                                    onClick={() => setSelectedUser(u)}
                                                    style={{ cursor: 'pointer' }}
                                                    className="user-row-hover"
                                                >
                                                    <td>
                                                        <div className="user-cell">
                                                            <div className="user-avatar">{u.username.charAt(0).toUpperCase()}</div>
                                                            <div>
                                                                <div style={{ fontWeight: 'bold', color: '#fff' }}>{u.username}</div>
                                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{new Date(u.createdAt).toLocaleDateString()}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <RiskBadge riskStats={u.riskStats} />
                                                    </td>
                                                    <td>
                                                        <BehaviorTags tags={u.behaviorTags} />
                                                    </td>
                                                    <td>₹{u.stats.totalIncome.toLocaleString()}</td>
                                                    <td>
                                                        <div className="health-bar-container">
                                                            <div
                                                                className="health-bar"
                                                                style={{
                                                                    flexBasis: `${u.stats.healthScore}%`,
                                                                    backgroundColor: u.stats.healthScore > 70 ? '#10b981' : u.stats.healthScore > 40 ? '#f59e0b' : '#ef4444'
                                                                }}
                                                            ></div>
                                                            <span className="health-text">{u.stats.healthScore}</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <button
                                                            className="btn-icon delete-btn"
                                                            onClick={(e) => { e.stopPropagation(); handleDeleteUser(u.id); }}
                                                            title="Delete User"
                                                        >
                                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                                                                <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                                                            </svg>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* 6. System Audit Log */}
                        <section className="admin-section" style={{ marginBottom: '40px' }}>
                            <div className="section-header">
                                <h3>System Audit Log</h3>
                            </div>
                            <div className="audit-log-container" style={{ maxHeight: '200px', overflowY: 'auto', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px' }}>
                                {auditLogs.length === 0 ? <p style={{ color: '#64748b', textAlign: 'center' }}>No recent activity.</p> : (
                                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                        {auditLogs.map(log => (
                                            <li key={log.id} style={{ padding: '8px', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                                                <span>
                                                    <strong style={{ color: '#a78bfa' }}>{log.admin}</strong>: {log.details}
                                                </span>
                                                <span style={{ color: '#64748b' }}>{new Date(log.timestamp).toLocaleString()}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </section>
                    </>
                )}

                {/* User Detail Drawer */}
                {selectedUser && (
                    <UserDetailDrawer
                        user={selectedUser}
                        onClose={() => setSelectedUser(null)}
                        onAddNote={handleAddNote}
                    />
                )}
            </main>
        </div>
    );
}

export default AdminDashboard;
