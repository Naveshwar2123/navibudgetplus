import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import './Personalization.css';

function Personalization() {
    const { theme, currency, language, toggleTheme, setCurrency, setLanguage, currencies, languages } = useTheme();
    const { user, updateSalary } = useAuth();

    return (
        <div className="personalization">
            {/* Appearance */}
            <section className="settings-section">
                <h4>Appearance</h4>

                <div className="setting-item">
                    <div className="setting-info">
                        <span className="setting-label">Theme</span>
                        <span className="setting-desc">Choose your preferred color scheme</span>
                    </div>
                    <div className="theme-toggle">
                        <button
                            className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
                            onClick={() => toggleTheme()}
                        >
                            🌙 Dark
                        </button>
                        <button
                            className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
                            onClick={() => toggleTheme()}
                        >
                            ☀️ Light
                        </button>
                    </div>
                </div>
            </section>

            {/* Currency */}
            <section className="settings-section">
                <h4>Regional</h4>

                <div className="setting-item">
                    <div className="setting-info">
                        <span className="setting-label">Currency</span>
                        <span className="setting-desc">Display currency for all amounts</span>
                    </div>
                    <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="setting-select"
                    >
                        {currencies.map(curr => (
                            <option key={curr.code} value={curr.symbol}>
                                {curr.symbol} {curr.name} ({curr.code})
                            </option>
                        ))}
                    </select>
                </div>

                <div className="setting-item">
                    <div className="setting-info">
                        <span className="setting-label">Language</span>
                        <span className="setting-desc">Application language (mock)</span>
                    </div>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="setting-select"
                    >
                        {languages.map(lang => (
                            <option key={lang.code} value={lang.code}>
                                {lang.name}
                            </option>
                        ))}
                    </select>
                </div>
            </section>

            {/* Account */}
            {user && (
                <section className="settings-section">
                    <h4>Account</h4>

                    <div className="account-info">
                        <div className="info-row">
                            <span className="info-label">Username</span>
                            <span className="info-value">{user.username}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Salary Type</span>
                            <span className="info-value">{user.salaryType === 'yearly' ? 'Yearly' : 'Monthly'}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Salary Amount</span>
                            <span className="info-value">{currency}{user.salaryAmount?.toLocaleString()}</span>
                        </div>
                    </div>

                    <button
                        className="btn btn-secondary w-full"
                        onClick={() => {
                            const newAmount = prompt('Enter new salary amount:', user.salaryAmount);
                            if (newAmount && !isNaN(parseFloat(newAmount))) {
                                updateSalary(user.salaryType, parseFloat(newAmount));
                            }
                        }}
                    >
                        Update Salary
                    </button>
                </section>
            )}

            {/* About */}
            <section className="settings-section">
                <h4>About</h4>
                <div className="about-info">
                    <p><strong>NaviBudget+</strong></p>
                    <p>A next-generation personal finance planning system</p>
                    <p className="version">Version 1.0.0</p>
                </div>
            </section>
        </div>
    );
}

export default Personalization;
