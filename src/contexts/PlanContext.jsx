import React, { createContext, useReducer, useEffect, useContext } from 'react';
import { db } from '../db/db';

const PlanContext = createContext();

const initialState = {
    totalIncome: 0,
    tasks: [], // { id, name, category, priority, urgency, allocated: 0 }
    currentCycle: null, // { month, year }
    guidanceNotes: [], // Array of strings/objects
    isSaved: true
};

function planReducer(state, action) {
    switch (action.type) {
        case 'SET_INCOME':
            return { ...state, totalIncome: Number(action.payload), isSaved: false };
        case 'ADD_TASK':
            return {
                ...state,
                tasks: [...state.tasks, { ...action.payload, id: Date.now(), allocated: 0 }],
                isSaved: false
            };
        case 'UPDATE_TASK':
            return {
                ...state,
                tasks: state.tasks.map(t => t.id === action.payload.id ? { ...t, ...action.payload } : t),
                isSaved: false
            };
        case 'REMOVE_TASK':
            return {
                ...state,
                tasks: state.tasks.filter(t => t.id !== action.payload),
                isSaved: false
            };
        case 'ADD_NOTE':
            return {
                ...state,
                guidanceNotes: [...state.guidanceNotes, { id: Date.now(), text: action.payload, timestamp: new Date() }],
                isSaved: false
            };
        case 'CLEAR_NOTES':
            return { ...state, guidanceNotes: [], isSaved: false };
        case 'LOAD_PLAN':
            return { ...state, ...action.payload, isSaved: true };
        default:
            return state;
    }
}

export function PlanProvider({ children }) {
    const [state, dispatch] = useReducer(planReducer, initialState);

    // Load latest cycle on mount (Mock logic for now, will connect to DB properly later)
    useEffect(() => {
        // async load logic here
    }, []);

    const savePlan = async () => {
        // Save to Dexie
        const cycleData = {
            month: new Date().getMonth(),
            year: new Date().getFullYear(),
            totalIncome: state.totalIncome
        };

        try {
            const cycleId = await db.budgetCycles.add(cycleData);
            const taskAllocations = state.tasks.map(t => ({
                cycleId,
                taskName: t.name,
                category: t.category,
                priority: t.priority,
                urgency: t.urgency,
                allocatedAmount: t.allocated
            }));
            await db.allocations.bulkAdd(taskAllocations);
            console.log("Plan saved to local DB!");
        } catch (error) {
            console.error("Failed to save plan:", error);
        }
    };

    return (
        <PlanContext.Provider value={{ state, dispatch, savePlan }}>
            {children}
        </PlanContext.Provider>
    );
}

export function usePlan() {
    return useContext(PlanContext);
}
