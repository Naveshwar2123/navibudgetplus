import { useFinance } from '../contexts/FinanceContext';
import './HealthIndex.css';

function HealthIndex() {
    const { healthIndex } = useFinance();

    if (!healthIndex) {
        return (
            <div className="health-index card">
                <h3>Financial Health Index</h3>
                <p className="no-data">Add expenses and investments to calculate your score</p>
            </div>
        );
    }

    const { score, rating, breakdown, suggestions } = healthIndex;

    const getScoreColor = (score) => {
        if (score >= 80) return '#10b981';
        if (score >= 60) return '#3b82f6';
        if (score >= 40) return '#f59e0b';
        return '#ef4444';
    };

    const circumference = 2 * Math.PI * 54;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
        <div className="health-index card">
            <h3>Financial Health Index</h3>

            <div className="score-container">
                {/* Circular Progress */}
                <div className="score-circle">
                    <svg viewBox="0 0 120 120">
                        <circle
                            className="score-bg"
                            cx="60"
                            cy="60"
                            r="54"
                            strokeWidth="8"
                            fill="none"
                        />
                        <circle
                            className="score-progress"
                            cx="60"
                            cy="60"
                            r="54"
                            strokeWidth="8"
                            fill="none"
                            strokeLinecap="round"
                            style={{
                                stroke: getScoreColor(score),
                                strokeDasharray: circumference,
                                strokeDashoffset
                            }}
                        />
                    </svg>
                    <div className="score-value">
                        <span className="score-number">{score}</span>
                        <span className="score-label">out of 100</span>
                    </div>
                </div>

                <div className={`score-rating rating-${rating.color}`}>
                    {rating.label}
                </div>
            </div>

            {/* Breakdown */}
            <div className="score-breakdown">
                {Object.entries(breakdown).map(([key, data]) => (
                    <div key={key} className="breakdown-item">
                        <div className="breakdown-header">
                            <span className="breakdown-label">
                                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </span>
                            <span className="breakdown-score">{data.score}/{data.max}</span>
                        </div>
                        <div className="progress-bar">
                            <div
                                className="progress-bar-fill"
                                style={{ width: `${(data.score / data.max) * 100}%` }}
                            ></div>
                        </div>
                        <span className="breakdown-value">{data.value}</span>
                    </div>
                ))}
            </div>

            {/* Suggestions */}
            {suggestions.length > 0 && (
                <div className="suggestions">
                    <h4>💡 Suggestions</h4>
                    <ul>
                        {suggestions.map((suggestion, idx) => (
                            <li key={idx}>{suggestion}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default HealthIndex;
