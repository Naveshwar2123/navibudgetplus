import React, { useEffect, useState } from 'react';

export default function AnimatedNumber({ value, prefix = '', suffix = '', formatter }) {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        let startTimestamp = null;
        const duration = 1000; // ms
        const startValue = displayValue;
        const endValue = Number(value) || 0;

        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);

            const current = startValue + (endValue - startValue) * (1 - Math.pow(1 - progress, 3)); // Ease out cubic
            setDisplayValue(current);

            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };

        window.requestAnimationFrame(step);
    }, [value]);

    const formatted = formatter ? formatter(displayValue) : Math.round(displayValue);

    return (
        <span className="tabular-nums">
            {prefix}{formatted}{suffix}
        </span>
    );
}
