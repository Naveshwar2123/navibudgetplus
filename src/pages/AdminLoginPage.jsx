import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './AuthPages.css'; // Reusing base styles but will add admin overrides

function AdminLoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!username.trim() || !password.trim()) {
            setError('Please fill in all fields');
            return;
        }

        setIsLoading(true);

        try {
            const result = await login(username.trim(), password);

            if (result.success) {
                // Check if user is actually an admin
                // We need to fetch the user again or rely on the fact that login sets state
                // However, state update in context is async-ish.
                // Better to check the result object if modify login to return user, 
                // but standard auth context usually updates state.
                // IMPORTANT: Login function in context returns { success: true } 
                // but doesn't return the user object directly in the return.
                // But `storage.js` `authenticateUser` returns the user.
                // Let's rely on the result being successful and then checking role via a quick check 
                // OR simpler: The ProtectedRoute will handle the redirection if not admin.
                // But for good UX, we should block non-admins here.

                // Hack: We can't easily check state immediately after login call in standard React without useEffect.
                // But we can check via Storage directly for this specific check to avoid race conditions 
                // or just navigate to /admin/dashboard and let the route guard kick them out if not admin.

                // Let's try to navigate. If they are not admin, the AdminRoute (which we will build) will redirect them.
                navigate('/admin/dashboard');
            } else {
                setError(result.error || 'Login failed');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-page admin-theme">
            <div className="auth-container">
                <Link to="/" className="auth-back">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    Back
                </Link>

                <div className="auth-card admin-card">
                    <div className="auth-header">
                        <div className="admin-badge">NaviBudget+</div>
                        <h1>Admin Portal</h1>
                        <p>Secure Access Control</p>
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

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label htmlFor="username">Admin ID</label>
                            <input
                                type="text"
                                id="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter Admin Username"
                                autoComplete="username"
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter Password"
                                autoComplete="current-password"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-full admin-btn"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <span className="spinner"></span>
                            ) : (
                                'Access Dashboard'
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>
                            First time?{' '}
                            <Link to="/admin/register">Register credentials</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminLoginPage;
