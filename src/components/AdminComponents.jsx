import React from 'react';
import '../admin.css';

export const RiskBadge = ({ riskStats }) => {
    if (!riskStats) return null;
    return (
        <span className={`risk-badge risk-${riskStats.level.toLowerCase()}`}>
            {riskStats.level}
        </span>
    );
};

export const BehaviorTags = ({ tags }) => {
    if (!tags || tags.length === 0) return null;
    // Show max 2 tags to avoid clutter
    const displayTags = tags.slice(0, 2);
    const remaining = tags.length - 2;

    return (
        <div className="behavior-tags">
            {displayTags.map(tag => (
                <span key={tag} className="behavior-tag" title={tag}>{tag}</span>
            ))}
            {remaining > 0 && <span className="behavior-tag more">+{remaining}</span>}
        </div>
    );
};

export const InsightCard = ({ title, value, subtext, status }) => {
    return (
        <div className={`admin-stat-card insight-card ${status || ''}`}>
            <h3>{title}</h3>
            <div className="stat-value">{value}</div>
            {subtext && <div className="stat-label">{subtext}</div>}
        </div>
    );
};

export const AdminAlert = ({ alerts }) => {
    if (!alerts || alerts.length === 0) return null;

    return (
        <div className="admin-alerts-container">
            {alerts.map((alert, index) => (
                <div key={index} className={`admin-alert alert-${alert.type}`}>
                    <span className="alert-icon">⚠️</span>
                    <span className="alert-message">{alert.message}</span>
                </div>
            ))}
        </div>
    );
};

export const UserDetailDrawer = ({ user, onClose, onAddNote }) => {
    const [note, setNote] = React.useState('');

    if (!user) return null;

    const riskLevel = user.riskStats?.level || 'Low';

    const handleAddNote = () => {
        if (!note.trim()) return;
        onAddNote(user.id, note);
        setNote('');
    };

    return (
        <div className="admin-drawer-overlay" onClick={onClose}>
            <div className="admin-drawer" onClick={e => e.stopPropagation()}>
                <header className={`drawer-header risk-header-${riskLevel.toLowerCase()}`}>
                    <div className="user-profile-large">
                        <div className="user-avatar-large">{user.username.charAt(0).toUpperCase()}</div>
                        <div>
                            <h2>{user.username}</h2>
                            <p>Member since {new Date(user.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <button className="close-drawer" onClick={onClose}>×</button>
                </header>

                <div className="drawer-content">
                    {/* Risk & Behavior Section */}
                    <section className="drawer-section">
                        <h3>Risk & Behavior Profile</h3>
                        <div className="profile-grid">
                            <div className="profile-item">
                                <label>Risk Score</label>
                                <div className="score-display">
                                    <span className="score-val" style={{ color: user.riskStats?.color }}>
                                        {user.riskStats?.score || 0}
                                    </span>
                                    <span className="score-level">/ 100</span>
                                </div>
                            </div>
                            <div className="profile-item">
                                <label>Behavior Tags</label>
                                <div className="tags-large">
                                    {user.behaviorTags?.map(tag => (
                                        <span key={tag} className="behavior-tag large">{tag}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Financial Snapshot */}
                    <section className="drawer-section">
                        <h3>Financial Snapshot</h3>
                        <div className="financial-snapshot-grid">
                            <div className="snap-item">
                                <span className="snap-label">Income</span>
                                <span className="snap-val">₹{user.stats.totalIncome.toLocaleString()}</span>
                            </div>
                            <div className="snap-item">
                                <span className="snap-label">Expenses</span>
                                <span className="snap-val">₹{user.stats.totalExpenses.toLocaleString()}</span>
                            </div>
                            <div className="snap-item">
                                <span className="snap-label">Savings</span>
                                <span className="snap-val">₹{user.stats.totalSavings.toLocaleString()}</span>
                            </div>
                            <div className="snap-item">
                                <span className="snap-label">Health Score</span>
                                <span className="snap-val">{user.stats.healthScore}</span>
                            </div>
                        </div>
                    </section>

                    {/* Admin Actions */}
                    <section className="drawer-section">
                        <h3>Admin Intervention</h3>
                        <div className="admin-actions">
                            <textarea
                                placeholder="Add an admin note..."
                                value={note}
                                onChange={e => setNote(e.target.value)}
                                className="admin-textarea"
                            />
                            <button className="btn-admin-action" onClick={handleAddNote}>
                                Add Evaluation Note
                            </button>
                        </div>

                        <div className="notes-history">
                            <h4>History</h4>
                            {user.adminNotes && user.adminNotes.length > 0 ? (
                                <ul className="notes-list">
                                    {user.adminNotes.map(n => (
                                        <li key={n.id} className="note-item">
                                            <p>{n.text}</p>
                                            <small>{new Date(n.date).toLocaleDateString()} by {n.admin}</small>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="no-notes">No admin notes yet.</p>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};
