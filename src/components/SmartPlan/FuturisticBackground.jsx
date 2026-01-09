import React from 'react';

export default function FuturisticBackground() {
    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: -1,
            background: 'var(--bg-dark)',
            overflow: 'hidden',
            pointerEvents: 'none'
        }}>
            {/* 1. Grid Mesh */}
            <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                backgroundImage: `
          linear-gradient(var(--border-subtle) 1px, transparent 1px),
          linear-gradient(90deg, var(--border-subtle) 1px, transparent 1px)
        `,
                backgroundSize: '40px 40px',
                opacity: 0.05,
                transform: 'perspective(500px) rotateX(10deg) scale(1.5)'
            }} />

            {/* 2. Scanning Beam */}
            <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, height: '5px',
                background: 'linear-gradient(90deg, transparent, var(--color-primary), transparent)',
                opacity: 0.2,
                animation: 'scan-vertical 8s linear infinite'
            }} />
            <style>
                {`@keyframes scan-vertical { 0% { top: -10%; } 100% { top: 110%; } }`}
            </style>

            {/* 3. Radial Vignette */}
            <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                background: 'radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.8) 100%)'
            }} />
        </div>
    );
}
