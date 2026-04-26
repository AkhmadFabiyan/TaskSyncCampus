import React from 'react';

function barColor(percent, overdue) {
    if (percent === 100) return 'var(--easy-color)';
    if (overdue) return 'var(--hard-color)';
    if (percent >= 50) return 'var(--primary)';
    if (percent >= 25) return 'var(--medium-color)';
    return 'rgba(148, 163, 184, 0.5)';
}

export function ProgressIndicator({ percent = 0, isOverdue = false }) {
    const fill = barColor(percent, isOverdue);
    const statusText = percent === 0 ? 'Belum dimulai'
        : percent === 100 ? '✅ Tuntas'
            : `${percent}% selesai`;

    return (
        <div>
            <div className="progress-container">
                <div className="progress-fill" style={{ width: `${percent}%`, backgroundColor: fill }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{statusText}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: fill }}>{percent}%</span>
            </div>
        </div>
    );
}
