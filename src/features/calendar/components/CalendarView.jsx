import React, { useState } from 'react';
import { useAcademicStore } from '../../../store/useAcademicStore';
import { formatTanggal } from '../../../shared/utils/academicIntelligence';

const HARI = ['Mg', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export function CalendarView() {
    const { assignments, selectedDateFilter, setSelectedDateFilter } = useAcademicStore();
    const [cur, setCur] = useState(() => {
        const d = new Date();
        return new Date(d.getFullYear(), d.getMonth(), 1);
    });

    const today = new Date();
    const yr = cur.getFullYear();
    const mo = cur.getMonth();
    const totalDays = new Date(yr, mo + 1, 0).getDate();
    const startIdx = new Date(yr, mo, 1).getDay();

    const pad = (n) => String(n).padStart(2, '0');
    const toStr = (day) => `${yr}-${pad(mo + 1)}-${pad(day)}`;
    const isCurToday = (day) => today.getFullYear() === yr && today.getMonth() === mo && today.getDate() === day;

    return (
        <div className="card" style={{ flexShrink: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <button className="btn btn-secondary" onClick={() => setCur(new Date(yr, mo - 1, 1))} style={{ padding: '4px 10px' }}>◀</button>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{BULAN[mo]} {yr}</span>
                <button className="btn btn-secondary" onClick={() => setCur(new Date(yr, mo + 1, 1))} style={{ padding: '4px 10px' }}>▶</button>
            </div>

            <div className="calendar-grid" style={{ marginBottom: 4 }}>
                {HARI.map(h => (
                    <div key={h} style={{ textAlign: 'center', fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-muted)', padding: '4px 0' }}>{h}</div>
                ))}
            </div>

            <div className="calendar-grid">
                {Array.from({ length: startIdx }, (_, i) => <div key={`b${i}`} />)}
                {Array.from({ length: totalDays }, (_, i) => {
                    const day = i + 1;
                    const dateStr = toStr(day);
                    const isToday = isCurToday(day);
                    const sel = selectedDateFilter === dateStr;
                    const hasDL = assignments.some(a => a.deadline === dateStr);
                    const hasStart = assignments.some(a => a.givenDate === dateStr);

                    let bg = 'rgba(255,255,255,0.04)';
                    let clr = 'var(--text-secondary)';
                    let fw = 400;
                    let border = '2px solid transparent';

                    if (isToday) { bg = 'var(--primary)'; clr = '#fff'; fw = 800; }
                    else if (sel) { bg = 'rgba(59,130,246,0.15)'; clr = '#fff'; fw = 700; border = '2px solid var(--primary)'; }

                    return (
                        <div key={day} className="calendar-day" onClick={() => setSelectedDateFilter(sel ? null : dateStr)}
                            style={{ background: bg, border }}>
                            <span style={{ fontSize: 'var(--text-sm)', color: clr, fontWeight: fw }}>{day}</span>
                            {(hasDL || hasStart) && (
                                <div style={{ position: 'absolute', bottom: 2, display: 'flex', gap: 2 }}>
                                    {hasStart && <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#60a5fa' }} />}
                                    {hasDL && <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--color-danger)' }} />}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div style={{ display: 'flex', gap: 20, marginTop: 14, justifyContent: 'center', padding: '8px 0', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#60a5fa', display: 'inline-block' }} /> Mulai
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-danger)', display: 'inline-block' }} /> Tenggat
                </span>
            </div>

            {selectedDateFilter && (
                <div style={{ marginTop: 12, fontSize: 'var(--text-sm)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--primary-muted)', color: 'var(--primary)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Filter: <strong style={{ color: '#fff' }}>{formatTanggal(selectedDateFilter)}</strong></span>
                    <button onClick={() => setSelectedDateFilter(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem', padding: '0 4px' }}>×</button>
                </div>
            )}
        </div>
    );
}
