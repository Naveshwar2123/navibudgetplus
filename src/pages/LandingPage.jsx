import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { translations } from '../utils/translations';
import LanguageSelector from '../components/common/LanguageSelector';
import './LandingPage.css';

function LandingPage() {
    const { language } = useTheme();
    const t = translations[language] || translations['en'];

    return (
        <div className="landing-page">
            <LanguageSelector />

            {/* Animated background elements */}
            <div className="landing-bg">
                <div className="bg-gradient"></div>
                <div className="bg-circles">
                    <div className="circle circle-1"></div>
                    <div className="circle circle-2"></div>
                    <div className="circle circle-3"></div>
                </div>
            </div>

            <div className="landing-content">
                {/* Logo/Brand */}
                <div className="landing-logo">
                    <div className="logo-icon">
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    <h1 className="logo-text">NaviBudget+</h1>
                </div>

                {/* Tagline */}
                <p className="landing-tagline">
                    {t.tagline}
                    <br />
                    <span className="tagline-highlight">{t.planSaveGrow}</span>
                </p>

                {/* Feature highlights */}
                <div className="landing-features">
                    <div className="feature-card">
                        <div className="feature-icon-box">📊</div>
                        <div className="feature-title">{t.features.salary.title}</div>
                        <div className="feature-desc">{t.features.salary.desc}</div>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon-box">🛡️</div>
                        <div className="feature-title">{t.features.risk.title}</div>
                        <div className="feature-desc">{t.features.risk.desc}</div>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon-box">🤖</div>
                        <div className="feature-title">{t.features.advisor.title}</div>
                        <div className="feature-desc">{t.features.advisor.desc}</div>
                    </div>
                </div>

                {/* Access Terminal */}
                <div className="access-terminal">
                    <div className="terminal-header">{t.access.header}</div>
                    <Link to="/login" className="btn btn-primary btn-large">
                        {t.access.login}
                    </Link>
                    <Link to="/register" className="btn btn-secondary btn-large">
                        {t.access.register}
                    </Link>
                    <div style={{ width: '100%', height: '1px', background: 'var(--border-subtle)', margin: '0.5rem 0' }}></div>
                    <Link to="/admin/login" className="btn btn-outline btn-large" style={{ opacity: 0.7, borderStyle: 'dashed' }}>
                        {t.access.admin}
                    </Link>
                </div>

                {/* Footer */}
                <p className="landing-footer">
                    {t.footer}
                </p>
            </div>
        </div>
    );
}

export default LandingPage;
