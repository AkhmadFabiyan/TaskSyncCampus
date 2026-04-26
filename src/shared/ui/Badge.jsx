import React from 'react';

const DANGER_KEYS = ['Hard', 'Sulit', 'danger', 'UAS', 'Tugas Terlambat!', 'Overdue'];
const WARN_KEYS = ['Medium', 'Sedang', 'warning', 'Project', 'UTS', 'Tugas Hari Ini!', 'Deadline Besok!'];
const OK_KEYS = ['Easy', 'Mudah', 'success', 'Tugas Selesai', 'Selesai'];

function resolveVariant(v) {
    if (DANGER_KEYS.includes(v)) return 'danger';
    if (WARN_KEYS.includes(v)) return 'warning';
    if (OK_KEYS.includes(v)) return 'success';
    return 'primary';
}

export function Badge({ children, variant = 'primary', className = '', style = {} }) {
    return (
        <span className={`badge badge-${resolveVariant(variant)} ${className}`} style={style}>
            {children}
        </span>
    );
}
