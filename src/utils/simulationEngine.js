export const runSimulation = (currentPlan, scenarios) => {
    // currentPlan: { totalIncome: number, tasks: Array<{ cost, category, priority }> }
    // scenarios: { incomeShock: boolean, expenseSpike: boolean, inflation: boolean }

    const months = ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'];
    let runningBalance = 0; // Assuming 0 starting savings for strict stress testing, or pass in actual savings later
    let crashMonth = null;
    let riskFree = true;

    // Calculate Base Baseline
    let baseIncome = Number(currentPlan.totalIncome) || 0;

    // Sum only "Survival" and "Lifestyle" for recurring expenses. 
    // "Growth" is treated as buffer/savings in this simplified model.
    let baseExpenses = currentPlan.tasks.reduce((acc, t) => {
        if (t.category === 'Growth') return acc; // Don't count saving as "spending" for survival check
        return acc + (Number(t.cost) || 0);
    }, 0);

    // Apply Scenarios
    if (scenarios.incomeShock) {
        baseIncome = baseIncome * 0.8; // 20% drop
    }

    if (scenarios.inflation) {
        baseExpenses = baseExpenses * 1.05; // 5% rise
    }

    const projection = months.map((month, index) => {
        let monthlyIncome = baseIncome;
        let monthlyExpenses = baseExpenses;

        // One-time shock in Month 2
        if (scenarios.expenseSpike && index === 1) {
            monthlyExpenses += 500;
        }

        const netFlow = monthlyIncome - monthlyExpenses;

        // Accumulate (assuming growth/savings are pocketed)
        // In a strict model, negative net flow eats into savings.
        const monthlySavings = Math.max(0, netFlow);

        // If net flow is negative, we are burning cash.
        // For this MVP, we just track "Did we survive the month?"
        const survived = netFlow >= 0;

        if (!survived && !crashMonth) {
            crashMonth = month;
            riskFree = false;
        }

        return {
            month,
            income: monthlyIncome,
            expenses: monthlyExpenses,
            net: netFlow,
            survived
        };
    });

    // Calculate Risk Scores
    const survivalRate = projection.filter(p => p.survived).length;
    const stabilityScore = Math.round((survivalRate / 6) * 100);

    const growthAllocation = currentPlan.tasks
        .filter(t => t.category === 'Growth')
        .reduce((acc, t) => acc + t.cost, 0);

    const growthScore = Math.min(100, Math.round((growthAllocation / (baseIncome || 1)) * 100 * 2)); // 50% savings = 100 score

    return {
        projection,
        crashMonth,
        scores: {
            stability: stabilityScore,
            growth: growthScore,
            resilience: scenarios.incomeShock ? stabilityScore : (stabilityScore * 0.8) // Penalize if not stress tested
        }
    };
};
