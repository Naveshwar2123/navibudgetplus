import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './AuthPages.css';

function RegisterPage() {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        confirmPassword: '',
        salaryType: 'monthly',
        salaryAmount: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError('');
    };

    const validateForm = () => {
        if (!formData.username.trim()) {
            return 'Username is required';
        }
        if (formData.username.length < 3) {
            return 'Username must be at least 3 characters';
        }
        if (!formData.password) {
            return 'Password is required';
        }
        if (formData.password.length < 4) {
            return 'Password must be at least 4 characters';
        }
        if (formData.password !== formData.confirmPassword) {
            return 'Passwords do not match';
        }
        if (!formData.salaryAmount || isNaN(formData.salaryAmount) || parseFloat(formData.salaryAmount) <= 0) {
            return 'Please enter a valid salary amount';
        }
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setIsLoading(true);

        try {
            const result = await register({
                username: formData.username.trim(),
                password: formData.password,
                salaryType: formData.salaryType,
                salaryAmount: formData.salaryAmount
            });

            if (result.success) {
                // Auto-login after registration
                navigate('/dashboard');
            } else {
                setError(result.error || 'Registration failed');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                {/* Back to Landing */}
                <Link to="/" className="auth-back">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    Back
                </Link>

                <div className="auth-card">
                    {/* Header */}
                    <div className="auth-header">
                        <h1>Create Account</h1>
                        <p>Start your financial planning journey</p>
                    </div>

                    {/* Error Message */}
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

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label htmlFor="username">Name / Username</label>
                            <input
                                type="text"
                                id="username"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="Enter your name"
                                autoComplete="username"
                                autoFocus
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="password">Password</label>
                                <input
                                    type="password"
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Create password"
                                    autoComplete="new-password"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="confirmPassword">Confirm Password</label>
                                <input
                                    type="password"
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm password"
                                    autoComplete="new-password"
                                />
                            </div>
                        </div>

                        <div className="form-divider">
                            <span>Salary Information</span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="salaryType">Salary Type</label>
                            <select
                                id="salaryType"
                                name="salaryType"
                                value={formData.salaryType}
                                onChange={handleChange}
                            >
                                <option value="monthly">Monthly Salary</option>
                                <option value="yearly">Yearly Salary</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="salaryAmount">
                                {formData.salaryType === 'monthly' ? 'Monthly' : 'Yearly'} Salary Amount (₹)
                            </label>
                            <input
                                type="number"
                                id="salaryAmount"
                                name="salaryAmount"
                                value={formData.salaryAmount}
                                onChange={handleChange}
                                placeholder="Enter your salary amount"
                                min="0"
                                step="100"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-full"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <span className="spinner"></span>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="auth-footer">
                        <p>
                            Already have an account?{' '}
                            <Link to="/login">Login here</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RegisterPage;
