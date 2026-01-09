import './ActionPanel.css';

function ActionPanel({ onAction }) {
    const actions = [
        {
            id: 'expense',
            label: 'Add Expense',
            icon: '💸',
            color: 'negative',
            description: 'Track a new expense'
        },
        {
            id: 'investment',
            label: 'Add Investment',
            icon: '📈',
            color: 'positive',
            description: 'Set up investment plan'
        },
        {
            id: 'goal',
            label: 'Add Goal',
            icon: '🎯',
            color: 'primary',
            description: 'Create a savings goal'
        },
        {
            id: 'lock',
            label: 'Lock Money',
            icon: '🔐',
            color: 'warning',
            description: 'Lock funds for discipline'
        }
    ];

    return (
        <div className="action-panel card">
            <h3 className="panel-title">Quick Actions</h3>
            <div className="action-grid">
                {actions.map((action, index) => (
                    <button
                        key={action.id}
                        className={`action-btn action-${action.color} animate-scale-in delay-${index * 100} hover-scale`}
                        style={{ animationDelay: `${index * 50}ms` }}
                        onClick={() => onAction(action.id)}
                    >
                        <span className="action-icon">{action.icon}</span>
                        <span className="action-label">{action.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

export default ActionPanel;
