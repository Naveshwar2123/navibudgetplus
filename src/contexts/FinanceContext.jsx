import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getUserData, saveUserData } from '../utils/storage';
import {
    getMonthlySalary,
    calculateTotalFixed,
    calculateTotalVariable,
    calculateAvailableBalance,
    calculateSalaryBreakdown,
    calculateHealthIndex,
    forecastNextMonth,
    calculateBucketAllocations
} from '../utils/calculations';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load user's financial data when user changes
    useEffect(() => {
        if (user) {
            const userData = getUserData(user.id);
            setData(userData);
        } else {
            setData(null);
        }
        setLoading(false);
    }, [user]);

    // Save data whenever it changes
    const saveData = useCallback((newData) => {
        if (user && newData) {
            saveUserData(user.id, newData);
            setData(newData);
        }
    }, [user]);

    // Get monthly salary
    const monthlySalary = user ? getMonthlySalary(user.salaryAmount, user.salaryType) : 0;

    // Add fixed expense
    const addFixedExpense = useCallback((expense) => {
        if (!data) return;

        const newExpense = {
            id: Date.now().toString(),
            ...expense,
            createdAt: new Date().toISOString()
        };

        const newData = {
            ...data,
            expenses: {
                ...data.expenses,
                fixed: [...data.expenses.fixed, newExpense]
            },
            history: [...data.history, { type: 'add_fixed_expense', ...newExpense, timestamp: new Date().toISOString() }]
        };

        saveData(newData);
    }, [data, saveData]);

    // Remove fixed expense
    const removeFixedExpense = useCallback((expenseId) => {
        if (!data) return;

        const newData = {
            ...data,
            expenses: {
                ...data.expenses,
                fixed: data.expenses.fixed.filter(e => e.id !== expenseId)
            }
        };

        saveData(newData);
    }, [data, saveData]);

    // Add variable expense
    const addVariableExpense = useCallback((expense) => {
        if (!data) return;

        const newExpense = {
            id: Date.now().toString(),
            ...expense,
            date: expense.date || new Date().toISOString()
        };

        const newData = {
            ...data,
            expenses: {
                ...data.expenses,
                variable: [...data.expenses.variable, newExpense]
            },
            history: [...data.history, { type: 'add_variable_expense', ...newExpense, timestamp: new Date().toISOString() }]
        };

        // Update monthly data
        const monthKey = getMonthKey(new Date(newExpense.date));
        const monthData = newData.monthlyData[monthKey] || { income: monthlySalary, totalExpenses: 0 };
        monthData.totalExpenses += newExpense.amount;
        newData.monthlyData[monthKey] = monthData;

        saveData(newData);
    }, [data, saveData, monthlySalary]);

    // Remove variable expense
    const removeVariableExpense = useCallback((expenseId) => {
        if (!data) return;

        const expense = data.expenses.variable.find(e => e.id === expenseId);
        const newData = {
            ...data,
            expenses: {
                ...data.expenses,
                variable: data.expenses.variable.filter(e => e.id !== expenseId)
            }
        };

        // Update monthly data
        if (expense) {
            const monthKey = getMonthKey(new Date(expense.date));
            if (newData.monthlyData[monthKey]) {
                newData.monthlyData[monthKey].totalExpenses -= expense.amount;
            }
        }

        saveData(newData);
    }, [data, saveData]);

    // Add investment
    const addInvestment = useCallback((investment) => {
        if (!data) return;

        const newInvestment = {
            id: Date.now().toString(),
            ...investment,
            createdAt: new Date().toISOString()
        };

        const newData = {
            ...data,
            investments: [...data.investments, newInvestment],
            history: [...data.history, { type: 'add_investment', ...newInvestment, timestamp: new Date().toISOString() }]
        };

        saveData(newData);
    }, [data, saveData]);

    // Remove investment
    const removeInvestment = useCallback((investmentId) => {
        if (!data) return;

        const newData = {
            ...data,
            investments: data.investments.filter(i => i.id !== investmentId)
        };

        saveData(newData);
    }, [data, saveData]);

    // Add goal
    const addGoal = useCallback((goal) => {
        if (!data) return;

        const newGoal = {
            id: Date.now().toString(),
            ...goal,
            currentAmount: 0,
            createdAt: new Date().toISOString()
        };

        const newData = {
            ...data,
            goals: [...data.goals, newGoal],
            history: [...data.history, { type: 'add_goal', ...newGoal, timestamp: new Date().toISOString() }]
        };

        saveData(newData);
    }, [data, saveData]);

    // Update goal progress
    const updateGoalProgress = useCallback((goalId, amount) => {
        if (!data) return;

        const newData = {
            ...data,
            goals: data.goals.map(g =>
                g.id === goalId
                    ? { ...g, currentAmount: Math.min(g.targetAmount, g.currentAmount + amount) }
                    : g
            )
        };

        saveData(newData);
    }, [data, saveData]);

    // Remove goal
    const removeGoal = useCallback((goalId) => {
        if (!data) return;

        const newData = {
            ...data,
            goals: data.goals.filter(g => g.id !== goalId)
        };

        saveData(newData);
    }, [data, saveData]);

    // Update bucket allocation
    const updateBucket = useCallback((bucketKey, allocated) => {
        if (!data) return;

        const newData = {
            ...data,
            buckets: {
                ...data.buckets,
                [bucketKey]: {
                    ...data.buckets[bucketKey],
                    allocated
                }
            }
        };

        saveData(newData);
    }, [data, saveData]);

    // Lock money
    const lockMoney = useCallback((type, amount) => {
        if (!data) return;

        const newData = {
            ...data,
            lockedMoney: {
                ...data.lockedMoney,
                [type]: (data.lockedMoney[type] || 0) + amount
            },
            history: [...data.history, { type: 'lock_money', category: type, amount, timestamp: new Date().toISOString() }]
        };

        saveData(newData);
    }, [data, saveData]);

    // Unlock money
    const unlockMoney = useCallback((type, amount) => {
        if (!data) return;

        const newData = {
            ...data,
            lockedMoney: {
                ...data.lockedMoney,
                [type]: Math.max(0, (data.lockedMoney[type] || 0) - amount)
            }
        };

        saveData(newData);
    }, [data, saveData]);

    // Computed values
    const computedValues = data ? {
        totalFixedExpenses: calculateTotalFixed(data.expenses.fixed),
        totalVariableExpenses: calculateTotalVariable(data.expenses.variable, new Date()),
        totalInvestments: data.investments.reduce((sum, inv) => sum + inv.monthlyAmount, 0),
        totalLockedMoney: Object.values(data.lockedMoney).reduce((sum, val) => sum + val, 0),
        availableBalance: calculateAvailableBalance(
            monthlySalary,
            data.expenses.fixed,
            data.expenses.variable,
            data.investments,
            data.lockedMoney
        ),
        salaryBreakdown: calculateSalaryBreakdown(
            monthlySalary,
            data.expenses.fixed,
            data.expenses.variable,
            data.investments,
            data.lockedMoney.emergency || 0
        ),
        healthIndex: calculateHealthIndex(
            monthlySalary,
            data.expenses,
            data.investments,
            data.lockedMoney.emergency || 0,
            data.monthlyData
        ),
        forecast: forecastNextMonth(data.monthlyData),
        bucketAllocations: calculateBucketAllocations(monthlySalary, data.buckets)
    } : null;

    const value = {
        data,
        loading,
        monthlySalary,
        ...computedValues,
        addFixedExpense,
        removeFixedExpense,
        addVariableExpense,
        removeVariableExpense,
        addInvestment,
        removeInvestment,
        addGoal,
        updateGoalProgress,
        removeGoal,
        updateBucket,
        lockMoney,
        unlockMoney
    };

    return (
        <FinanceContext.Provider value={value}>
            {children}
        </FinanceContext.Provider>
    );
}

// Helper function
function getMonthKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function useFinance() {
    const context = useContext(FinanceContext);
    if (!context) {
        throw new Error('useFinance must be used within a FinanceProvider');
    }
    return context;
}

export default FinanceContext;
