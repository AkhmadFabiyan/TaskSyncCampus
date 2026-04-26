import React, { useState } from 'react';
import { useAcademicStore } from '../../../store/useAcademicStore';
import { formatTanggal, isToday, parseLocalDate } from '../../../shared/utils/academicIntelligence';

export function TimelinePanel() {
    const { timelineNodes, assignments, courses } = useAcademicStore();
    const [expanded, setExpanded] = useState(false);

    const nodes = timelineNodes.map(tn => {
        const assignment = assignments.find(a => a.id === tn.assignmentId);
        const course = assignment ? courses.find(c => c.id === assignment.courseId) : null;
        return {
            ...tn,
            assignmentTitle: assignment?.title || 'Unknown',
            courseName: course?.name || 'Unknown',
            deadline: assignment?.deadline,
            progress: assignment?.progress || 0
        };
    }).filter(n => n.progress < 100)
        .sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));

    const doneCount = nodes.filter(n => n.completed).length;

    return (
        <div className="card" style={{ flex: 1, padding: 'var(--space-3)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ margin: 0, color: 'var(--primary)', fontSize: '1.2rem' }}>Timeline Akademik</h2>
                    <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {nodes.length} milestone • {doneCount} selesai
                    </p>
                </div>
                <button className="btn btn-primary mobile-toggle-view" onClick={() => setExpanded(!expanded)}
                    style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                    {expanded ? 'Tutup Detail' : 'Lihat Detail'}
                </button>
            </div>

            <div className={`timeline-content-wrapper ${expanded ? 'expanded' : ''}`} style={{ flexDirection: 'column', gap: 'var(--space-1)', marginTop: 8 }}>
                {nodes.length === 0 && (
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', marginTop: 20 }}>
                        Tidak ada milestone yang mensyaratkan tindakan Anda.
                    </div>
                )}

                {nodes.map(node => {
                    const overdue = !node.completed && parseLocalDate(node.date) < new Date(new Date().toDateString());
                    const borderClr = node.completed ? 'var(--easy-color)' : overdue ? 'var(--hard-color)' : 'var(--primary)';

                    return (
                        <div key={node.id} className="card card-sm" style={{ background: 'var(--bg-dark)', borderLeft: `4px solid ${borderClr}` }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                                <input type="checkbox" checked={node.completed} readOnly title="Diatur otomatis lewat progres tugas"
                                    style={{ marginTop: 2, cursor: 'not-allowed', transform: 'scale(1.3)', accentColor: 'var(--primary)', opacity: 0.7 }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{
                                        fontSize: '0.95rem', fontWeight: 'bold',
                                        color: node.completed ? 'var(--text-secondary)' : '#fff',
                                        textDecoration: node.completed ? 'line-through' : 'none'
                                    }}>
                                        {node.title}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginTop: 6, fontWeight: 600 }}>
                                        {node.courseName} • {node.assignmentTitle}
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 10, fontSize: '0.75rem' }}>
                                        <span style={{ color: overdue ? 'var(--hard-color)' : 'var(--text-secondary)', fontWeight: overdue ? 'bold' : 'normal' }}>
                                            Cek Fisik: {isToday(node.date) ? 'Hari Ini' : formatTanggal(node.date)}
                                        </span>
                                        <span style={{ color: 'var(--text-primary)', background: 'rgba(255,255,255,0.08)', padding: '4px 6px', borderRadius: 4, display: 'inline-block', alignSelf: 'flex-start' }}>
                                            Final: {isToday(node.deadline) ? 'Hari Ini!' : formatTanggal(node.deadline)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div style={{ height: 32 }} />
            </div>
        </div>
    );
}
