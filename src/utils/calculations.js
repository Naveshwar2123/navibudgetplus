/**
 * Financial Calculations Utility Module
 * All math functions for salary breakdown, investments, and forecasting
 */

/**
 * Convert yearly salary to monthly
 */
export function yearlyToMonthly(yearlySalary) {
    return yearlySalary / 12;
}

/**
 * Convert monthly salary to yearly
 */
export function monthlyToYearly(monthlySalary) {
    return monthlySalary * 12;
}

/**
 * Get monthly salary regardless of salary type
 */
export function getMonthlySalary(salaryAmount, salaryType) {
    return salaryType === 'yearly' ? yearlyToMonthly(salaryAmount) : salaryAmount;
}

/**
 * Calculate total fixed expenses
 */
export function calculateTotalFixed(fixedExpenses) {
    return fixedExpenses.reduce((sum, expense) => sum + expense.amount, 0);
}

/**
 * Calculate total variable expenses for a period
 */
export function calculateTotalVariable(variableExpenses, month = null) {
    let expenses = variableExpenses;

    if (month) {
        expenses = expenses.filter(exp => {
            const expDate = new Date(exp.date);
            return expDate.getMonth() === month.getMonth() &&
                expDate.getFullYear() === month.getFullYear();
        });
    }

    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
}

/**
 * Calculate available balance
 * Monthly salary - Fixed expenses - Variable expenses - Investments - Locked money
 */
export function calculateAvailableBalance(monthlySalary, fixedExpenses, variableExpenses, investments, lockedMoney) {
    const totalFixed = calculateTotalFixed(fixedExpenses);
    const totalVariable = calculateTotalVariable(variableExpenses, new Date());
    const totalInvestments = investments.reduce((sum, inv) => sum + inv.monthlyAmount, 0);
    const totalLocked = Object.values(lockedMoney).reduce((sum, val) => sum + val, 0);

    return monthlySalary - totalFixed - totalVariable - totalInvestments - totalLocked;
}

/**
 * Calculate salary breakdown percentages
 */
export function calculateSalaryBreakdown(monthlySalary, fixedExpenses, variableExpenses, investments, savings) {
    const totalFixed = calculateTotalFixed(fixedExpenses);
    const totalVariable = calculateTotalVariable(variableExpenses, new Date());
    const totalInvestments = investments.reduce((sum, inv) => sum + inv.monthlyAmount, 0);

    return {
        fixedExpenses: {
            amount: totalFixed,
            percentage: (totalFixed / monthlySalary) * 100
        },
        variableExpenses: {
            amount: totalVariable,
            percentage: (totalVariable / monthlySalary) * 100
        },
        investments: {
            amount: totalInvestments,
            percentage: (totalInvestments / monthlySalary) * 100
        },
        savings: {
            amount: savings,
            percentage: (savings / monthlySalary) * 100
        },
        free: {
            amount: monthlySalary - totalFixed - totalVariable - totalInvestments - savings,
            percentage: ((monthlySalary - totalFixed - totalVariable - totalInvestments - savings) / monthlySalary) * 100
        }
    };
}

/**
 * Calculate compound interest for investment projections
 * A = P(1 + r/n)^(nt)
 * P = Principal (monthly investment * 12 * years for SIP)
 * r = Annual interest rate
 * n = Number of times interest compounds per year
 * t = Time in years
 */
export function calculateInvestmentGrowth(monthlyAmount, years, riskLevel) {
    // Expected annual returns based on risk level (conservative estimates)
    const annualReturns = {
        low: 0.06,      // 6% - Like FD, debt funds
        medium: 0.10,   // 10% - Like balanced funds
        high: 0.14      // 14% - Like equity funds (historical average)
    };

    const rate = annualReturns[riskLevel] || annualReturns.medium;
    const monthlyRate = rate / 12;
    const months = years * 12;

    // SIP formula: FV = P × [(1 + r)^n – 1] / r × (1 + r)
    const futureValue = monthlyAmount *
        (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));

    const totalInvested = monthlyAmount * months;
    const estimatedReturns = futureValue - totalInvested;

    return {
        totalInvested,
        estimatedReturns,
        futureValue: Math.round(futureValue),
        annualReturnRate: rate * 100
    };
}

/**
 * Generate investment growth data for chart (year by year)
 */
export function generateInvestmentChartData(monthlyAmount, years, riskLevel) {
    const data = [];

    for (let year = 0; year <= years; year++) {
        const result = calculateInvestmentGrowth(monthlyAmount, year, riskLevel);
        data.push({
            year: `Year ${year}`,
            invested: result.totalInvested,
            value: result.futureValue
        });
    }

    return data;
}

/**
 * Calculate Financial Health Index (0-100)
 */
export function calculateHealthIndex(monthlySalary, expenses, investments, emergencyFund, monthlyData) {
    let score = 0;
    const breakdown = {};

    // 1. Savings Rate (30 points max)
    // Ideal: Save 20%+ of income
    const totalExpenses = calculateTotalFixed(expenses.fixed) + calculateTotalVariable(expenses.variable, new Date());
    const savingsRate = ((monthlySalary - totalExpenses) / monthlySalary) * 100;
    const savingsScore = Math.min(30, (savingsRate / 20) * 30);
    breakdown.savingsRate = { score: Math.round(savingsScore), max: 30, value: savingsRate.toFixed(1) + '%' };
    score += savingsScore;

    // 2. Expense Discipline (25 points max)
    // Based on how well expenses stay within budget
    const expenseRatio = totalExpenses / monthlySalary;
    const expenseScore = expenseRatio <= 0.5 ? 25 : Math.max(0, 25 - ((expenseRatio - 0.5) * 50));
    breakdown.expenseDiscipline = { score: Math.round(expenseScore), max: 25, value: (expenseRatio * 100).toFixed(1) + '%' };
    score += expenseScore;

    // 3. Investment Consistency (25 points max)
    // Having regular investments
    const totalInvestmentMonthly = investments.reduce((sum, inv) => sum + inv.monthlyAmount, 0);
    const investmentRate = (totalInvestmentMonthly / monthlySalary) * 100;
    const investmentScore = Math.min(25, (investmentRate / 15) * 25);
    breakdown.investmentConsistency = { score: Math.round(investmentScore), max: 25, value: investmentRate.toFixed(1) + '%' };
    score += investmentScore;

    // 4. Emergency Fund Strength (20 points max)
    // Ideal: 6 months of expenses
    const monthlyExpenseAvg = totalExpenses || 1;
    const emergencyMonths = emergencyFund / monthlyExpenseAvg;
    const emergencyScore = Math.min(20, (emergencyMonths / 6) * 20);
    breakdown.emergencyFund = { score: Math.round(emergencyScore), max: 20, value: emergencyMonths.toFixed(1) + ' months' };
    score += emergencyScore;

    return {
        score: Math.round(score),
        breakdown,
        rating: getHealthRating(score),
        suggestions: generateSuggestions(breakdown)
    };
}

/**
 * Get health rating based on score
 */
function getHealthRating(score) {
    if (score >= 80) return { label: 'Excellent', color: 'positive' };
    if (score >= 60) return { label: 'Good', color: 'info' };
    if (score >= 40) return { label: 'Fair', color: 'warning' };
    return { label: 'Needs Work', color: 'negative' };
}

/**
 * Generate improvement suggestions
 */
function generateSuggestions(breakdown) {
    const suggestions = [];

    if (breakdown.savingsRate.score < 20) {
        suggestions.push('Try to save at least 20% of your income each month.');
    }
    if (breakdown.expenseDiscipline.score < 15) {
        suggestions.push('Your expenses are high. Review and reduce non-essential spending.');
    }
    if (breakdown.investmentConsistency.score < 15) {
        suggestions.push('Start or increase your monthly investments for long-term wealth.');
    }
    if (breakdown.emergencyFund.score < 15) {
        suggestions.push('Build an emergency fund covering 6 months of expenses.');
    }

    if (suggestions.length === 0) {
        suggestions.push('Great job! Keep maintaining your financial discipline.');
    }

    return suggestions;
}

/**
 * Expense Forecasting using 3-month rolling average
 */
export function forecastNextMonth(monthlyData) {
    const months = Object.keys(monthlyData).sort().slice(-3);

    if (months.length < 2) {
        return null;
    }

    const recentExpenses = months.map(m => monthlyData[m].totalExpenses || 0);
    const average = recentExpenses.reduce((sum, val) => sum + val, 0) / recentExpenses.length;

    // Calculate trend
    let trend = 0;
    if (recentExpenses.length >= 2) {
        trend = (recentExpenses[recentExpenses.length - 1] - recentExpenses[0]) / recentExpenses.length;
    }

    const forecast = average + trend;

    return {
        predicted: Math.round(forecast),
        average: Math.round(average),
        trend: trend > 0 ? 'increasing' : trend < 0 ? 'decreasing' : 'stable',
        trendAmount: Math.abs(Math.round(trend))
    };
}

/**
 * Detect Lifestyle Inflation
 * Compare income growth rate vs expense growth rate
 */
export function detectLifestyleInflation(salaryHistory, expenseHistory) {
    if (salaryHistory.length < 2 || expenseHistory.length < 2) {
        return null;
    }

    const oldSalary = salaryHistory[0];
    const newSalary = salaryHistory[salaryHistory.length - 1];
    const salaryGrowth = ((newSalary - oldSalary) / oldSalary) * 100;

    const oldExpenses = expenseHistory[0];
    const newExpenses = expenseHistory[expenseHistory.length - 1];
    const expenseGrowth = ((newExpenses - oldExpenses) / oldExpenses) * 100;

    const inflationRisk = expenseGrowth > salaryGrowth;
    const difference = expenseGrowth - salaryGrowth;

    return {
        salaryGrowth: salaryGrowth.toFixed(1),
        expenseGrowth: expenseGrowth.toFixed(1),
        inflationRisk,
        difference: difference.toFixed(1),
        message: inflationRisk
            ? `Your expenses increased ${difference.toFixed(1)}% faster than your income.`
            : 'Your spending is within healthy limits relative to income growth.'
    };
}

/**
 * Calculate goal completion time
 */
export function calculateGoalTimeline(targetAmount, currentAmount, monthlyContribution) {
    if (monthlyContribution <= 0) {
        return { months: Infinity, years: Infinity, achievable: false };
    }

    const remaining = targetAmount - currentAmount;
    if (remaining <= 0) {
        return { months: 0, years: 0, achievable: true, completed: true };
    }

    const months = Math.ceil(remaining / monthlyContribution);
    const years = (months / 12).toFixed(1);

    return {
        months,
        years: parseFloat(years),
        achievable: true,
        completed: false
    };
}

/**
 * Calculate bucket allocation based on salary
 */
export function calculateBucketAllocations(monthlySalary, buckets) {
    const allocations = {};

    for (const [key, bucket] of Object.entries(buckets)) {
        const limitAmount = (bucket.limit / 100) * monthlySalary;
        const usedPercentage = (bucket.allocated / limitAmount) * 100;
        const isOverLimit = bucket.allocated > limitAmount;

        allocations[key] = {
            allocated: bucket.allocated,
            limit: bucket.limit,
            limitAmount,
            usedPercentage: Math.min(100, usedPercentage),
            isOverLimit,
            remaining: Math.max(0, limitAmount - bucket.allocated)
        };
    }

    return allocations;
}

/**
 * Format currency
 */
export function formatCurrency(amount, currency = '₹') {
    const formatted = new Intl.NumberFormat('en-IN', {
        maximumFractionDigits: 0
    }).format(Math.abs(amount));

    return amount < 0 ? `-${currency}${formatted}` : `${currency}${formatted}`;
}

/**
 * Format percentage
 */
export function formatPercentage(value, decimals = 1) {
    return `${value.toFixed(decimals)}%`;
}

/**
 * Generate monthly chart data from history
 */
export function generateMonthlyChartData(monthlyData, months = 6) {
    const data = [];
    const now = new Date();

    for (let i = months - 1; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const monthName = date.toLocaleString('default', { month: 'short' });

        const monthData = monthlyData[key] || { income: 0, totalExpenses: 0 };

        data.push({
            month: monthName,
            income: monthData.income || 0,
            expenses: monthData.totalExpenses || 0,
            savings: (monthData.income || 0) - (monthData.totalExpenses || 0)
        });
    }

    return data;
}
