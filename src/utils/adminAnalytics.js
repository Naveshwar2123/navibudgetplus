/**
 * Admin Analytics Engine
 * Provides intelligent insights, behavior classification, and risk assessment.
 */

/**
 * Analyze User Behavior and assign tags
 * @param {Object} stats - User's financial stats (income, expenses, savings, investments)
 * @returns {Array} tags - List of behavior tags
 */
export const analyzeUserBehavior = (stats) => {
    const tags = [];
    const { totalIncome, totalExpenses, totalSavings, totalInvestments } = stats;

    if (!totalIncome) return ['New User'];

    const expenseRatio = totalExpenses / totalIncome;
    const savingsRatio = totalSavings / totalIncome;
    const investmentRatio = totalInvestments / totalIncome;

    // Positive Behaviors
    if (savingsRatio >= 0.20) tags.push('Consistent Saver');
    if (investmentRatio >= 0.15) tags.push('Future Investor');
    if (expenseRatio <= 0.50) tags.push('Frugal Living');
    if (totalIncome > 100000 && savingsRatio > 0.3) tags.push('High Net Growth');

    // Risky Behaviors
    if (expenseRatio >= 0.90) tags.push('Living Paycheck to Paycheck');
    if (expenseRatio >= 0.70 && savingsRatio < 0.05) tags.push('High-Risk Spender');
    if (totalIncome > 150000 && savingsRatio < 0.10) tags.push('Income Rich, Savings Poor');
    if (totalIncome < 30000 && expenseRatio < 0.8) tags.push('Efficient Low-Income');

    // Planning Styles
    if (totalInvestments > totalSavings * 2) tags.push('Aggressive Investor');
    if (totalSavings > totalInvestments * 3) tags.push('Conservative Saver');

    return tags.length ? tags : ['Balanced User'];
};

/**
 * Calculate Financial Risk Score (0-100)
 * Higher score = HIGHER RISK (Red)
 * @param {Object} stats 
 * @returns {Object} { score, level, color }
 */
export const calculateRiskScore = (stats) => {
    const { totalIncome, totalExpenses, totalSavings } = stats;

    // Base Risk: Started at 0
    let risk = 0;

    if (!totalIncome || totalIncome === 0) return { score: 0, level: 'Unknown', color: '#94a3b8' };

    const expenseRatio = totalExpenses / totalIncome;
    const savingsBuffer = totalSavings / (totalExpenses || 1); // Months of buffer

    // 1. Expense Stress (Max 50 pts)
    if (expenseRatio > 1.0) risk += 50;
    else if (expenseRatio > 0.9) risk += 40;
    else if (expenseRatio > 0.8) risk += 30;
    else if (expenseRatio > 0.7) risk += 20;
    else if (expenseRatio > 0.5) risk += 10;

    // 2. Savings Buffer Safety (Max 40 pts prevention, logic reversed: lack of buffer adds risk)
    if (savingsBuffer < 1) risk += 40;        // Less than 1 month buffer
    else if (savingsBuffer < 3) risk += 20;   // Less than 3 months
    else if (savingsBuffer < 6) risk += 10;   // Less than 6 months
    // > 6 months adds 0 risk

    // 3. Absolute Low Income Vulnerability (Max 10 pts)
    if (totalIncome < 15000) risk += 10;

    // Cap at 100
    risk = Math.min(100, Math.max(0, risk));

    let level = 'Low';
    let color = '#10b981'; // Green

    if (risk >= 75) {
        level = 'Critical';
        color = '#ef4444'; // Red
    } else if (risk >= 50) {
        level = 'High';
        color = '#f97316'; // Orange
    } else if (risk >= 25) {
        level = 'Medium';
        color = '#f59e0b'; // Amber
    }

    return { score: risk, level, color };
};

/**
 * Generate System-Wide Insights & Alerts
 * @param {Array} usersWithStats 
 */
export const generateSystemInsights = (users) => {
    const insights = [];
    const alerts = [];

    const totalUsers = users.length;
    if (totalUsers === 0) return { insights, alerts };

    const avgRisk = users.reduce((acc, u) => acc + u.riskStats.score, 0) / totalUsers;
    const highRiskUsers = users.filter(u => u.riskStats.level === 'Critical' || u.riskStats.level === 'High');

    // Insight 1: System Health
    insights.push({
        title: 'System Risk Index',
        value: avgRisk.toFixed(1),
        status: avgRisk < 30 ? 'Healthy' : avgRisk < 60 ? 'Moderate' : 'Critical',
        trend: avgRisk < 50 ? 'stable' : 'increasing' // Mock trend
    });

    // Insight 2: Aggressive Planners
    const aggressiveInvestors = users.filter(u => u.behaviorTags.includes('Aggressive Investor')).length;
    insights.push({
        title: 'Aggressive Planners',
        value: `${((aggressiveInvestors / totalUsers) * 100).toFixed(1)}%`,
        status: 'Neutral'
    });

    // Alerts
    if (highRiskUsers.length > 0) {
        alerts.push({
            type: 'danger',
            message: `${highRiskUsers.length} users detected at Critical Financial Risk. Immediate review recommended.`
        });
    }

    if (totalUsers > 5 && avgRisk > 60) {
        alerts.push({
            type: 'warning',
            message: `System-wide financial stress detected. Average user expense ratio exceeding 70%.`
        });
    }

    return { insights, alerts };
};

/**
 * SIMULATION ENGINE
 * Runs "What-If" scenarios on user data without permanent modification.
 * @param {Array} users - Original user list
 * @param {Object} scenario - { type: 'INCOME_DROP' | 'INFLATION' | 'MARKET_CRASH', value: 0.1 }
 */
export const simulateSystemState = (users, scenario) => {
    if (!scenario || !scenario.type) return users;

    return users.map(user => {
        const stats = { ...user.stats };
        let modified = false;

        switch (scenario.type) {
            case 'INCOME_DROP':
                // Reduce income by percentage (value: 0.1 = 10%)
                stats.totalIncome = stats.totalIncome * (1 - scenario.value);
                modified = true;
                break;
            case 'INFLATION':
                // Increase expenses
                stats.totalExpenses = stats.totalExpenses * (1 + scenario.value);
                modified = true;
                break;
            case 'MARKET_CRASH':
                // Reduce investment value
                stats.totalInvestments = stats.totalInvestments * (1 - scenario.value);
                modified = true;
                break;
        }

        if (modified) {
            // Re-calculate Risk & Behavior based on NEW simulated stats
            const riskStats = calculateRiskScore(stats);
            const behaviorTags = analyzeUserBehavior(stats);
            // Recalculate Health Score (simplified version of storage.js logic)
            let healthScore = 0;
            if (stats.totalIncome > stats.totalExpenses) healthScore += 30;
            if (stats.totalSavings > (stats.totalIncome * 0.1)) healthScore += 20;
            if (stats.totalInvestments > (stats.totalIncome * 0.1)) healthScore += 20;
            healthScore += 30; // base
            healthScore = Math.min(100, Math.max(0, healthScore)); // Clamp
            if (stats.totalExpenses > stats.totalIncome) healthScore = Math.max(10, healthScore - 30); // Penalty

            return {
                ...user,
                stats: { ...stats, healthScore },
                riskStats,
                behaviorTags,
                isSimulated: true
            };
        }
        return user;
    });
};
