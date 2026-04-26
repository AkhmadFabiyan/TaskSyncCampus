import React from 'react';
import { useAcademicStore } from '../../../store/useAcademicStore';
import { parseLocalDate, getTodayStr } from '../../../shared/utils/academicIntelligence';

function StatCard({ label, value, subtext, colorVar = 'var(--text-primary)', bgMuted, borderColor, isLarge }) {
    return (
        <div className="insight-card card" style={{
            display: 'flex', flexDirection: 'column',
            padding: 'var(--space-3)',
            background: bgMuted || 'var(--bg-card)',
            borderColor: borderColor || 'rgba(255,255,255,0.07)',
            boxShadow: borderColor ? `0 0 16px ${bgMuted}` : 'var(--shadow-soft)',
            gap: 6, minWidth: 0,
        }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: colorVar, opacity: 0.85 }}>
                {label}
            </span>
            <span style={{ fontSize: isLarge ? 'var(--text-3xl)' : 'var(--text-2xl)', fontWeight: 900, color: colorVar, lineHeight: 1 }}>
                {value}
            </span>
            <span style={{ fontSize: 'var(--text-xs)', color: colorVar, opacity: 0.7, fontWeight: 500 }}>
                {subtext}
            </span>
        </div>
    );
}

export function DashboardInsights() {
    const { assignments, courses } = useAcademicStore();

    const todayStr = getTodayStr();
    const dueToday = assignments.filter(a => a.deadline === todayStr && a.progress < 100);

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const approaching = assignments.filter(a => {
        if (a.progress === 100) return false;
        const dl = parseLocalDate(a.deadline);
        dl.setHours(0, 0, 0, 0);
        const diff = Math.ceil((dl - now) / 86400000);
        return diff > 0 && diff <= 3;
    });

    const overdue = assignments.filter(a => {
        if (a.progress === 100) return false;
        const dl = parseLocalDate(a.deadline);
        dl.setHours(0, 0, 0, 0);
        return dl < now;
    });

    const activeCount = assignments.filter(a => a.progress < 100).length;

    return (
        <div className="insights-grid">
            <StatCard label="Mata Kuliah Aktif" value={courses.length} subtext="Semester Ini" colorVar="var(--primary)" />

            <StatCard
                label="⚠ Tenggat Terlewat" value={overdue.length}
                subtext={overdue.length > 0 ? 'Segera selesaikan!' : 'Tidak ada keterlambatan'}
                colorVar={overdue.length > 0 ? 'var(--color-danger)' : 'var(--color-success)'}
                bgMuted={overdue.length > 0 ? 'rgba(239,68,68,0.08)' : undefined}
                borderColor={overdue.length > 0 ? 'rgba(239,68,68,0.3)' : undefined}
                isLarge={overdue.length > 0}
            />

            <StatCard
                label="Tugas Hari Ini" value={dueToday.length}
                subtext={dueToday.length > 0 ? 'Tenggat kolektif pada 23:59' : 'Tidak ada tugas hari ini'}
                colorVar={dueToday.length > 0 ? 'var(--color-urgent)' : 'var(--text-secondary)'}
                bgMuted={dueToday.length > 0 ? 'rgba(249,115,22,0.08)' : undefined}
                borderColor={dueToday.length > 0 ? 'rgba(249,115,22,0.3)' : undefined}
            />

            <StatCard
                label="Zona Siaga (≤ 3 Hari)" value={approaching.length}
                subtext={`dari ${activeCount} tugas aktif`}
                colorVar={approaching.length > 0 ? 'var(--color-warning)' : 'var(--text-secondary)'}
            />
        </div>
    );
}
