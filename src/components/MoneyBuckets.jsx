import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatCurrency } from '../utils/calculations';
import './MoneyBuckets.css';

function MoneyBuckets() {
    const { data, bucketAllocations, updateBucket, lockMoney, unlockMoney, monthlySalary } = useFinance();
    const { currency } = useTheme();

    const bucketConfig = [
        { key: 'needs', label: 'Needs', icon: '🏠', color: 'primary', description: 'Essential expenses' },
        { key: 'wants', label: 'Wants', icon: '🎮', color: 'secondary', description: 'Discretionary spending' },
        { key: 'investments', label: 'Investments', icon: '📈', color: 'positive', description: 'Wealth building' },
        { key: 'emergency', label: 'Emergency', icon: '🆘', color: 'warning', description: 'Safety net fund' },
        { key: 'learning', label: 'Learning', icon: '📚', color: 'info', description: 'Self-improvement' }
    ];

    const handleAllocate = (bucketKey, amount) => {
        const parsed = parseFloat(amount);
        if (!isNaN(parsed) && parsed >= 0) {
            updateBucket(bucketKey, parsed);
        }
    };

    return (
        <div className="money-buckets card">
            <div className="buckets-header">
                <div className="header-info">
                    <h2>Money Buckets</h2>
                    <p>Automatically allocate your salary into purpose-driven buckets</p>
                </div>
            </div>

            {/* Monthly Salary Reference */}
            <div className="salary-reference">
                <span>Monthly Salary:</span>
                <strong>{formatCurrency(monthlySalary, currency)}</strong>
            </div>

            {/* Buckets Grid */}
            <div className="buckets-grid">
                {bucketConfig.map(bucket => {
                    const allocation = bucketAllocations?.[bucket.key] || {
                        allocated: 0,
                        limitAmount: 0,
                        usedPercentage: 0,
                        isOverLimit: false,
                        remaining: 0
                    };

                    return (
                        <div
                            key={bucket.key}
                            className={`bucket-card bucket-${bucket.color} ${allocation.isOverLimit ? 'over-limit' : ''}`}
                        >
                            <div className="bucket-header">
                                <span className="bucket-icon">{bucket.icon}</span>
                                <div className="bucket-info">
                                    <h4 className="bucket-name">{bucket.label}</h4>
                                    <p className="bucket-desc">{bucket.description}</p>
                                </div>
                            </div>

                            <div className="bucket-limit">
                                <span className="limit-label">Limit: {data?.buckets?.[bucket.key]?.limit || 0}% of salary</span>
                                <span className="limit-amount">({formatCurrency(allocation.limitAmount, currency)})</span>
                            </div>

                            <div className="bucket-allocation">
                                <label>Allocated Amount ({currency})</label>
                                <input
                                    type="number"
                                    value={allocation.allocated || ''}
                                    onChange={(e) => handleAllocate(bucket.key, e.target.value)}
                                    placeholder="0"
                                    min="0"
                                />
                            </div>

                            <div className="bucket-progress">
                                <div className="progress-bar">
                                    <div
                                        className={`progress-bar-fill ${allocation.isOverLimit ? 'over-limit' : ''}`}
                                        style={{
                                            width: `${Math.min(100, allocation.usedPercentage)}%`,
                                            background: allocation.isOverLimit
                                                ? 'var(--color-negative)'
                                                : `var(--color-${bucket.color})`
                                        }}
                                    ></div>
                                </div>
                                <span className="progress-text">
                                    {allocation.usedPercentage.toFixed(0)}%
                                </span>
                            </div>

                            {allocation.isOverLimit && (
                                <div className="bucket-warning">
                                    ⚠️ Over budget by {formatCurrency(allocation.allocated - allocation.limitAmount, currency)}
                                </div>
                            )}

                            <div className="bucket-remaining">
                                Remaining: {formatCurrency(allocation.remaining, currency)}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Locked Money Section */}
            <div className="locked-section">
                <h3>🔐 Locked Funds</h3>
                <p>Lock money to prevent accidental spending and build discipline</p>

                <div className="locked-grid">
                    <div className="locked-card">
                        <div className="locked-header">
                            <span>📈 Investment Lock</span>
                            <span className="locked-amount">
                                {formatCurrency(data?.lockedMoney?.investments || 0, currency)}
                            </span>
                        </div>
                        <div className="locked-actions">
                            <button
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                    const amount = prompt('Enter amount to lock for investments:');
                                    if (amount && parseFloat(amount) > 0) {
                                        lockMoney('investments', parseFloat(amount));
                                    }
                                }}
                            >
                                + Lock
                            </button>
                            <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => {
                                    const amount = prompt('Enter amount to unlock:');
                                    if (amount && parseFloat(amount) > 0) {
                                        unlockMoney('investments', parseFloat(amount));
                                    }
                                }}
                                disabled={!data?.lockedMoney?.investments}
                            >
                                - Unlock
                            </button>
                        </div>
                    </div>

                    <div className="locked-card">
                        <div className="locked-header">
                            <span>🆘 Emergency Lock</span>
                            <span className="locked-amount">
                                {formatCurrency(data?.lockedMoney?.emergency || 0, currency)}
                            </span>
                        </div>
                        <div className="locked-actions">
                            <button
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                    const amount = prompt('Enter amount to lock for emergency:');
                                    if (amount && parseFloat(amount) > 0) {
                                        lockMoney('emergency', parseFloat(amount));
                                    }
                                }}
                            >
                                + Lock
                            </button>
                            <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => {
                                    const amount = prompt('Enter amount to unlock:');
                                    if (amount && parseFloat(amount) > 0) {
                                        unlockMoney('emergency', parseFloat(amount));
                                    }
                                }}
                                disabled={!data?.lockedMoney?.emergency}
                            >
                                - Unlock
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default MoneyBuckets;
