/**
 * Storage Utility Module
 * Handles localStorage operations with password hashing simulation
 */

import { analyzeUserBehavior, calculateRiskScore } from './adminAnalytics';

// Simple hash function for password security (for demonstration)
// In production, use bcrypt or similar on backend
export function hashPassword(password) {
  let hash = 0;
  const salt = 'smartfinance_v1';
  const saltedPassword = salt + password + salt;

  for (let i = 0; i < saltedPassword.length; i++) {
    const char = saltedPassword.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }

  // Convert to hex string and make it longer
  const hexHash = Math.abs(hash).toString(16);
  return hexHash.padStart(16, '0').repeat(2);
}

// Verify password against stored hash
export function verifyPassword(password, storedHash) {
  return hashPassword(password) === storedHash;
}

// Get all users from localStorage
export function getUsers() {
  try {
    const users = localStorage.getItem('smartfinance_users');
    return users ? JSON.parse(users) : [];
  } catch {
    return [];
  }
}

// Save users to localStorage
export function saveUsers(users) {
  localStorage.setItem('smartfinance_users', JSON.stringify(users));
}

// Find user by username
export function findUser(username) {
  const users = getUsers();
  return users.find(u => u.username.toLowerCase() === username.toLowerCase());
}

// Create new user (or admin)
export function createUser(userData) {
  const users = getUsers();

  // Check if username already exists
  if (findUser(userData.username)) {
    return { success: false, error: 'Username already exists' };
  }

  // Check if attempting to create FIRST admin (free pass)
  // If role is admin, check if any admin exists
  if (userData.role === 'admin') {
    const hasAdmin = users.some(u => u.role === 'admin');
    if (!hasAdmin) {
      logAdminAction('System', 'ADMIN_INIT', 'First admin account created');
    }
  }
  // If admins exist, verification is required (logic handled in UI/Context, here we just allow if passed)
  // For strictness, if this function is called directly, we assume validation passed at the call site.
  // For strictness, if this function is called directly, we assume validation passed at the call site.

  const newUser = {
    id: Date.now().toString(),
    username: userData.username,
    passwordHash: hashPassword(userData.password),
    role: userData.role || 'user', // 'user' or 'admin'
    salaryType: userData.salaryType || 'monthly',
    salaryAmount: parseFloat(userData.salaryAmount) || 0,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
    preferences: {
      theme: 'dark',
      currency: '₹',
      language: 'en'
    }
  };

  users.push(newUser);
  saveUsers(users);

  // Initialize user's financial data
  initializeUserData(newUser.id);

  return { success: true, user: { ...newUser, passwordHash: undefined } };
}

// Authenticate user
export function authenticateUser(username, password) {
  const users = getUsers();
  const userIndex = users.findIndex(u => u.username.toLowerCase() === username.toLowerCase());

  if (userIndex === -1) {
    return { success: false, error: 'User not found' };
  }

  const user = users[userIndex];

  if (!verifyPassword(password, user.passwordHash)) {
    return { success: false, error: 'Invalid password' };
  }

  // Update last login
  users[userIndex].lastLogin = new Date().toISOString();
  saveUsers(users);

  return { success: true, user: { ...users[userIndex], passwordHash: undefined } };
}

// Delete user (Hard Delete)
export function deleteUser(userId) {
  let users = getUsers();
  const user = users.find(u => u.id === userId);

  if (!user) return false;

  // Remove user
  users = users.filter(u => u.id !== userId);
  saveUsers(users);

  logAdminAction('Admin', 'USER_DELETE', `Deleted user ID: ${userId} (${user.username})`);

  // Remove user data
  localStorage.removeItem(`smartfinance_data_${userId}`);

  // Remove session if it's this user
  const session = localStorage.getItem('smartfinance_session');
  if (session) {
    const { userId: sessionUserId } = JSON.parse(session);
    if (sessionUserId === userId) {
      clearSession();
    }
  }

  return true;
}

// Get current logged in user
export function getCurrentUser() {
  try {
    const session = localStorage.getItem('smartfinance_session');
    if (!session) return null;

    const { userId, expiresAt } = JSON.parse(session);

    // Check if session expired
    if (new Date(expiresAt) < new Date()) {
      clearSession();
      return null;
    }

    const users = getUsers();
    const user = users.find(u => u.id === userId);

    // If user deleted but session exists
    if (!user) {
      clearSession();
      return null;
    }

    return { ...user, passwordHash: undefined };
  } catch {
    return null;
  }
}

// Set session
export function setSession(userId) {
  const session = {
    userId,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
  };
  localStorage.setItem('smartfinance_session', JSON.stringify(session));
}

// Clear session (logout)
export function clearSession() {
  localStorage.removeItem('smartfinance_session');
}

// Initialize user's financial data
export function initializeUserData(userId) {
  const initialData = {
    expenses: {
      fixed: [],
      variable: []
    },
    investments: [],
    goals: [],
    buckets: {
      needs: { allocated: 0, limit: 50 },      // % of salary
      wants: { allocated: 0, limit: 30 },
      investments: { allocated: 0, limit: 20 },
      emergency: { allocated: 0, limit: 10 },
      learning: { allocated: 0, limit: 5 }
    },
    lockedMoney: {
      investments: 0,
      emergency: 0
    },
    history: [],
    monthlyData: {}
  };

  localStorage.setItem(`smartfinance_data_${userId}`, JSON.stringify(initialData));
}

// Get user's financial data
export function getUserData(userId) {
  try {
    const data = localStorage.getItem(`smartfinance_data_${userId}`);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

// Save user's financial data
export function saveUserData(userId, data) {
  localStorage.setItem(`smartfinance_data_${userId}`, JSON.stringify(data));
}

// Update user preferences
export function updateUserPreferences(userId, preferences) {
  const users = getUsers();
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex !== -1) {
    users[userIndex].preferences = {
      ...users[userIndex].preferences,
      ...preferences
    };
    saveUsers(users);
    return true;
  }
  return false;
}

// Update user salary
export function updateUserSalary(userId, salaryType, salaryAmount) {
  const users = getUsers();
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex !== -1) {
    users[userIndex].salaryType = salaryType;
    users[userIndex].salaryAmount = parseFloat(salaryAmount);
    saveUsers(users);
    return users[userIndex];
  }
  return null;
}

// --- ADMIN HELPERS ---

// Get all users with their full financial stats for admin dashboard
export function getAllUsersWithStats() {
  const users = getUsers();

  return users.map(user => {
    const data = getUserData(user.id) || {};
    const expenses = data.expenses || { fixed: [], variable: [] };

    // Calculate Totals
    const totalFixed = expenses.fixed?.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0) || 0;
    const totalVariable = expenses.variable?.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0) || 0;
    const totalExpenses = totalFixed + totalVariable;

    const totalInvestments = data.investments?.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0) || 0;
    const totalSavings = (data.buckets?.emergency?.allocated || 0) + (data.buckets?.learning?.allocated || 0);

    // Financial Health Score Calculation (Simple Algo)
    // 1. Income > Expenses (+30)
    // 2. Savings > 10% (+20)
    // 3. Investments > 10% (+20)
    // 4. No Overspending in buckets (+30)

    let score = 0;
    const income = user.salaryAmount || 0;

    if (income > totalExpenses) score += 30;
    if (totalSavings > (income * 0.1)) score += 20;
    if (totalInvestments > (income * 0.1)) score += 20;
    // Assume no overspending for now as default
    score += 30;

    // Cap score
    score = Math.min(100, score);
    if (totalExpenses > income) score = Math.max(10, score - 20); // Penalty

    // Calculate Risk & Behavior
    const riskStats = calculateRiskScore({ totalIncome: income, totalExpenses, totalSavings });
    const behaviorTags = analyzeUserBehavior({ totalIncome: income, totalExpenses, totalSavings, totalInvestments });

    return {
      ...user,
      passwordHash: undefined,
      stats: {
        totalIncome: income,
        totalExpenses,
        totalSavings,
        totalInvestments,
        healthScore: score
      },
      // New Intelligent Metrics
      riskStats,
      behaviorTags,
      adminNotes: getAdminNotes(user.id)
    };
  });
}

// --- ADMIN NOTES & AUDIT LOG ---

export function addAdminNote(userId, note, adminName) {
  const notes = getAdminNotes(userId);
  notes.push({
    id: Date.now(),
    text: note,
    admin: adminName,
    date: new Date().toISOString()
  });
  localStorage.setItem(`smartfinance_notes_${userId}`, JSON.stringify(notes));
  return notes;
}

export function getAdminNotes(userId) {
  try {
    const notes = localStorage.getItem(`smartfinance_notes_${userId}`);
    return notes ? JSON.parse(notes) : [];
  } catch {
    return [];
  }
}

export function logAdminAction(adminName, action, details) {
  try {
    const logs = getAdminAuditLog();
    logs.unshift({ // Newest first
      id: Date.now(),
      admin: adminName,
      action,
      details,
      timestamp: new Date().toISOString()
    });
    // Keep last 100 logs
    if (logs.length > 100) logs.pop();

    localStorage.setItem('smartfinance_admin_audit', JSON.stringify(logs));
  } catch (error) {
    console.error("Failed to log admin action", error);
  }
}

export function getAdminAuditLog() {
  try {
    const logs = localStorage.getItem('smartfinance_admin_audit');
    return logs ? JSON.parse(logs) : [];
  } catch {
    return [];
  }
}
