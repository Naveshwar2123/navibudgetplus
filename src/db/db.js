import Dexie from 'dexie';

export const db = new Dexie('NaviBudgetDB');

db.version(1).stores({
    userProfile: '++id, name, strategy', // Single record for now
    budgetCycles: '++id, month, year, totalIncome, [month+year]', // Indexed by month+year for lookups
    allocations: '++id, cycleId, taskName, category, priority, urgency, allocatedAmount',
    history: '++id, date, eventType, description' // For the "Coach" to see logs
});
