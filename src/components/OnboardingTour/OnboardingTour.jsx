import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import './OnboardingTour.css';

function OnboardingTour() {
    const [isOpen, setIsOpen] = useState(false);
    const [step, setStep] = useState(0);

    const steps = [
        {
            title: "Welcome to NaviBudget+",
            description: "Your personal command center for financial freedom. Track expenses, plan investments, and reach your goals.",
            icon: "🚀"
        },
        {
            title: "Financial Health",
            description: "Check your 'Health Index' in the Overview tab. It gives you a score based on your savings, debt, and spending habits.",
            icon: "❤️"
        },
        {
            title: "Budget Buckets",
            description: "Use the 50/30/20 rule! Allocate your income into Needs, Wants, and Savings buckets to stay disciplined.",
            icon: "🪣"
        },
        {
            title: "Investment Planning",
            description: "Visualize your future wealth. Use the Investment Planner to see how compound interest grows your money over time.",
            icon: "📈"
        },
        {
            title: "You're All Set!",
            description: "Start by adding your salary and logging your first expense. Let's build that wealth!",
            icon: "🎉"
        }
    ];

    useEffect(() => {
        const tourCompleted = localStorage.getItem('smartfinance_tour_completed');
        if (!tourCompleted) {
            // Small delay to allow app to load
            const timer = setTimeout(() => setIsOpen(true), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleNext = () => {
        if (step < steps.length - 1) {
            setStep(s => s + 1);
        } else {
            handleFinish();
        }
    };

    const handlePrev = () => {
        if (step > 0) {
            setStep(s => s - 1);
        }
    };

    const handleFinish = () => {
        localStorage.setItem('smartfinance_tour_completed', 'true');
        setIsOpen(false);
    };

    if (!isOpen) return null;

    return (
        <Modal title="Quick Tour" onClose={handleFinish} size="medium">
            <div className="onboarding-content">
                <div key={step} className="animate-scale-in">
                    <div className="tour-image">{steps[step].icon}</div>
                    <h3 className="tour-title">{steps[step].title}</h3>
                    <p className="tour-description">{steps[step].description}</p>
                </div>

                <div className="tour-dots">
                    {steps.map((_, index) => (
                        <div
                            key={index}
                            className={`dot ${index === step ? 'active' : ''}`}
                            onClick={() => setStep(index)}
                        />
                    ))}
                </div>

                <div className="tour-footer">
                    <button
                        className="btn btn-outline"
                        onClick={handlePrev}
                        disabled={step === 0}
                        style={{ visibility: step === 0 ? 'hidden' : 'visible' }}
                    >
                        Previous
                    </button>

                    <button
                        className={`btn ${step === steps.length - 1 ? 'btn-finish' : 'btn-primary'}`}
                        onClick={handleNext}
                    >
                        {step === steps.length - 1 ? 'Get Started' : 'Next'}
                    </button>
                </div>
            </div>
        </Modal>
    );
}

export default OnboardingTour;
