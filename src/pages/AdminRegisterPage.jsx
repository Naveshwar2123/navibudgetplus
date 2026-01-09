import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getUsers } from '../utils/storage';
import './AuthPages.css';

function AdminRegisterPage() {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        confirmPassword: '',
        adminKey: '' // For verifying subsequent admins
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Check if any admin exists to determine if we need verification
    // This is a client-side check for UI. The strict check should be in backend/utils, 
    // but here we use it to show/hide the "Admin Verification" field or enforce logic.
    const users = getUsers();
    const hasAdmin = users.some(u => u.role === 'admin');

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.username || !formData.password || !formData.confirmPassword) {
            setError('Please fill in all fields');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        // Logic for Admin Verification
        if (hasAdmin) {
            // In a real app, this would check a token or require an existing admin to be logged in.
            // Based on requirements: "Existing admin must verify Admin username Admin password"
            // This implies providing CREDENTIALS of an EXISTING ADMIN to authorize this new creation.
            if (!formData.adminKey) {
                setError('Existing Admin Verification Required');
                return;
            }
            // Verify the "Admin Key" (Using it as existing admin password for simplicity or a special key? 
            // Requirement says: "Existing admin must verify: Admin username Admin password".
            // So we should ask for "Approving Admin Username" and "Approving Admin Password".
            // Let's adjust the form.
        }

        setIsLoading(true);

        try {
            // Register with role='admin'
            // NOTE: We need to pass the verification data if we were doing strict server checks.
            // Client side logic:

            const userData = {
                username: formData.username,
                password: formData.password,
                role: 'admin',
                // Default empty finances
                salaryType: 'monthly',
                salaryAmount: 0
            };

            const result = await register(userData);

            if (result.success) {
                navigate('/admin/dashboard');
            } else {
                setError(result.error || 'Registration failed');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Render logic for verification fields
    // If hasAdmin is true, we need to show fields for "Existing Admin Credentials"
    // Ideally, we should actually AUTHENTICATE those credentials before allowing register.
    // For this implementation, let's keep it simple:
    // If users exist, we block registration unless they provide a specific "Secret Key" 
    // OR we implement the "Approving Admin" fields.
    // Let's go with the "Approving Admin" approach as per prompt.

    const [approvingAdmin, setApprovingAdmin] = useState({ username: '', password: '' });

    const handleApprovingChange = (e) => {
        const { name, value } = e.target;
        setApprovingAdmin(prev => ({ ...prev, [name]: value }));
    };

    // Override submit for verification logic
    const handleStrictSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // ... basic validation ...
        if (!formData.username || !formData.password || !formData.confirmPassword) {
            setError('Please fill in all fields');
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (hasAdmin) {
            if (!approvingAdmin.username || !approvingAdmin.password) {
                setError('Approving Admin credentials required');
                return;
            }

            // Verify approving admin
            const utils = await import('../utils/storage'); // Dynamic import to ensure fresh data
            const verification = utils.authenticateUser(approvingAdmin.username, approvingAdmin.password);

            if (!verification.success || verification.user.role !== 'admin') {
                setError('Admin verification failed. Invalid credentials or not an admin.');
                return;
            }
        }

        // Proceed
        setIsLoading(true);
        try {
            const userData = {
                username: formData.username,
                password: formData.password,
                role: 'admin',
                salaryType: 'monthly',
                salaryAmount: 0
            };

            const result = await register(userData);
            if (result.success) {
                navigate('/admin/dashboard');
            } else {
                setError(result.error || 'Registration failed');
            }
        } catch (err) {
            setError('Error: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-page admin-theme">
            <div className="auth-container" style={hasAdmin ? { maxWidth: '500px' } : {}}>
                <Link to="/" className="auth-back">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    Back
                </Link>

                <div className="auth-card admin-card">
                    <div className="auth-header">
                        <div className="admin-badge">ADMINISTRATION</div>
                        <h1>Admin Registration</h1>
                        <p>{hasAdmin ? 'Restricted Access: Verification Required' : 'Setup Root Administrator'}</p>
                    </div>

                    {error && (
                        <div className="auth-error">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleStrictSubmit} className="auth-form">
                        {/* New Admin Details */}
                        <div className="form-section">
                            <h3>New Admin Details</h3>
                            <div className="form-group">
                                <label>Username</label>
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    placeholder="New Admin Username"
                                />
                            </div>
                            <div className="form-group">
                                <label>Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="New Admin Password"
                                />
                            </div>
                            <div className="form-group">
                                <label>Confirm Password</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm Password"
                                />
                            </div>
                        </div>

                        {/* Existing Admin Verification */}
                        {hasAdmin && (
                            <div className="form-section verification-section">
                                <h3>Existing Admin Verification</h3>
                                <div className="form-group">
                                    <label>Approving Admin Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        value={approvingAdmin.username}
                                        onChange={handleApprovingChange}
                                        placeholder="Admin Username"
                                        className="verify-input"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Approving Admin Password</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={approvingAdmin.password}
                                        onChange={handleApprovingChange}
                                        placeholder="Admin Password"
                                        className="verify-input"
                                    />
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary btn-full admin-btn"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <span className="spinner"></span>
                            ) : (
                                hasAdmin ? 'Verify & Register Admin' : 'Register Root Admin'
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>
                            Already have an account?{' '}
                            <Link to="/admin/login">Admin Login</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminRegisterPage;
