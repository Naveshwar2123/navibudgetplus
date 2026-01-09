/**
 * TaskCostDatabase.js
 * A static database of common tasks/expenses in Indian Context (INR)
 * Used for estimation purposes.
 */

export const TASK_COST_DB = {
    // HEALTH & FITNESS
    'gym': { cost: 1500, label: 'Gym Membership' },
    'yoga': { cost: 1000, label: 'Yoga Class' },
    'protein': { cost: 2500, label: 'Whey Protein' },
    'medical': { cost: 2000, label: 'Medical Checkup' },

    // ENTERTAINMENT & SUBSCRIPTIONS
    'netflix': { cost: 650, label: 'Netflix Premium' },
    'spotify': { cost: 119, label: 'Spotify Premium' },
    'amazon': { cost: 299, label: 'Amazon Prime' },
    'cinema': { cost: 500, label: 'Movie Night (2 ppl)' },

    // FOOD & GROCERY
    'groceries': { cost: 5000, label: 'Monthly Groceries' },
    'dining': { cost: 1500, label: 'Fine Dining' },
    'coffee': { cost: 2000, label: 'Daily Coffee Run' },

    // TRAVEL & COMMUTE
    'fuel': { cost: 3000, label: 'Bike/Car Fuel' },
    'uber': { cost: 4000, label: 'Daily Cabs' },
    'metro': { cost: 1000, label: 'Metro Pass' },
    'trip': { cost: 15000, label: 'Weekend Trip' },

    // EDUCATION
    'course': { cost: 500, label: 'Udemy Course' },
    'books': { cost: 1000, label: 'Books/Learning' },

    // UTILITIES
    'internet': { cost: 1000, label: 'Broadband/WiFi' },
    'mobile': { cost: 500, label: 'Mobile Postpaid' },
    'electricity': { cost: 1500, label: 'Electricity Bill' },

    // HOUSING
    'rent': { cost: 15000, label: 'Rent (1BHK avg)' },
    'maintenance': { cost: 2000, label: 'Society Maintenance' }
};

export const getEstimatedCost = (taskName) => {
    const key = taskName.toLowerCase().trim();

    // Exact match check
    if (TASK_COST_DB[key]) {
        return TASK_COST_DB[key].cost;
    }

    // Partial match check (e.g. "gym fee" matches "gym")
    const foundKey = Object.keys(TASK_COST_DB).find(k => key.includes(k));
    if (foundKey) {
        return TASK_COST_DB[foundKey].cost;
    }

    return 0; // Unknown cost
};
