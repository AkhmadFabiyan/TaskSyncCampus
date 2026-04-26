import React, { useState } from 'react';
import { useAcademicStore } from '../../../store/useAcademicStore';
import { calculateAcademicWeek, getDeadlineStatus, formatTanggal, isToday, getTodayStr } from '../../../shared/utils/academicIntelligence';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import { ProgressIndicator } from '../../../shared/ui/ProgressIndicator';

export function AssignmentBoard({ selectedCourseId }) {
    const { courses, assignments, addAssignment, deleteAssignment, updateAssignmentProgress, semesterStartDate, selectedDateFilter } = useAcademicStore();

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        title: '', description: '',
        givenDate: getTodayStr(), deadline: getTodayStr(),
        taskType: 'Tugas Harian'
    });

    if (!selectedCourseId) {
        return (
            <div className="card" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 'var(--space-4)', color: 'var(--text-secondary)', border: 'none' }}>
                <h3 style={{ fontWeight: 500, fontSize: '1.1rem' }}>Silakan pilih Mata Kuliah dari Menu Navigasi</h3>
            </div>
        );
    }

    const course = courses.find(c => c.id === selectedCourseId);
    let filtered = assignments.filter(a => a.courseId === selectedCourseId);
    if (selectedDateFilter) {
        filtered = filtered.filter(a => a.givenDate === selectedDateFilter || a.deadline === selectedDateFilter);
    }

    const handleAdd = (e) => {
        e.preventDefault();
        if (!form.title || !form.givenDate || !form.deadline) return;

        if (new Date(form.deadline) < new Date(form.givenDate)) {
            alert('Deadline tidak boleh sebelum tanggal diberikan!');
            return;
        }

        addAssignment({ ...form, courseId: selectedCourseId });
        setForm({ title: '', description: '', givenDate: getTodayStr(), deadline: getTodayStr(), taskType: 'Tugas Harian' });
        setShowForm(false);
    };

    const updateField = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div>
                <h1 style={{ margin: 0, color: 'var(--primary)', fontSize: '1.6rem', fontWeight: 800 }}>{course?.name}</h1>
                <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Sistem Manajemen Tugas Akademik</p>
            </div>

            <Button variant={showForm ? 'secondary' : 'primary'} onClick={() => setShowForm(!showForm)} style={{ alignSelf: 'flex-start' }}>
                {showForm ? '✕ Tutup Form' : '＋ Tambah Tugas'}
            </Button>

            {showForm && (
                <form onSubmit={handleAdd} className="card" style={{ background: 'var(--bg-card)', padding: 'var(--space-3)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                    <input className="input-control" required placeholder="Judul Hakiki Tugas" value={form.title} onChange={e => updateField('title', e.target.value)} style={{ fontWeight: 600 }} />
                    <input className="input-control" placeholder="Deskripsi Singkat (Opsional)" value={form.description} onChange={e => updateField('description', e.target.value)} />
                    <div className="form-row">
                        <div className="form-group">
                            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Tgl Diberikan</label>
                            <input className="input-control" required type="date" value={form.givenDate} onChange={e => updateField('givenDate', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Tenggat Waktu</label>
                            <input className="input-control" required type="date" value={form.deadline} onChange={e => updateField('deadline', e.target.value)} />
                        </div>
                    </div>
                    <select className="input-control" value={form.taskType} onChange={e => updateField('taskType', e.target.value)} style={{ fontWeight: 500 }}>
                        <option value="Tugas Harian">Tugas Harian</option>
                        <option value="Project">Project Besar</option>
                        <option value="UTS">Ujian Tengah Semester</option>
                        <option value="UAS">Ujian Akhir Semester</option>
                    </select>
                    <Button type="submit" variant="primary" style={{ marginTop: 8, padding: 12 }}>Kunci dan Jadwalkan Tugas</Button>
                </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {filtered.length === 0 && (
                    <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px 20px', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)' }}>
                        Belum ada tugas tercatat.
                    </div>
                )}

                {filtered.map(a => {
                    const weekDue = calculateAcademicWeek(a.deadline, semesterStartDate);
                    const status = getDeadlineStatus(a.deadline, a.progress);
                    const late = status.variant === 'danger';
                    const done = a.progress === 100;

                    const borderAccent = late ? 'var(--hard-color)' : done ? 'var(--easy-color)' : 'var(--primary)';
                    const infoBg = late ? 'rgba(239,68,68,0.08)' : done ? 'rgba(16,185,129,0.08)' : 'rgba(255,255,255,0.03)';

                    return (
                        <div key={a.id} className="card" style={{ padding: 'var(--space-3)', display: 'flex', flexDirection: 'column', gap: 16, borderLeft: `4px solid ${borderAccent}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0, flexWrap: 'wrap' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: done ? 'var(--text-secondary)' : 'var(--text-primary)', textDecoration: done ? 'line-through' : 'none' }}>{a.title}</h3>
                                    <Badge variant={status.variant}>{status.label}</Badge>
                                </div>
                                <Button variant="danger" onClick={() => deleteAssignment(a.id)} style={{ flexShrink: 0 }}>Hapus</Button>
                            </div>

                            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                                <Badge variant={a.taskType}>{a.taskType}</Badge>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.06)', padding: '3px 8px', borderRadius: 4, fontWeight: 600 }}>Minggu ke-{weekDue}</span>
                            </div>

                            {a.description && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{a.description}</p>}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, background: infoBg, padding: '12px 16px', borderRadius: 'var(--radius-sm)', maxWidth: '100%', overflow: 'hidden' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>Mulai Direncanakan</span>
                                    <span style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 500, wordBreak: 'break-word' }}>
                                        {isToday(a.givenDate) ? 'Hari Ini' : formatTanggal(a.givenDate)}
                                    </span>
                                </div>
                                <div style={{ height: 1, background: 'rgba(255,255,255,0.06)' }} />
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: late ? 'var(--hard-color)' : 'var(--text-secondary)', fontWeight: 700, letterSpacing: '0.05em' }}>TENGGAT AKHIR</span>
                                    <span style={{ color: late ? 'var(--hard-color)' : 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 700, wordBreak: 'break-word' }}>
                                        {isToday(a.deadline) ? '⚠️ Hari Ini (23:59)' : formatTanggal(a.deadline)}
                                    </span>
                                </div>
                            </div>

                            <div style={{ paddingTop: 8 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 12 }}>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Tingkat Penuntasan</span>
                                    <select value={a.progress} onChange={e => updateAssignmentProgress(a.id, Number(e.target.value))}
                                        style={{ background: 'var(--bg-dark)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', padding: '6px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', outline: 'none', fontWeight: 600, fontSize: '0.85rem' }}>
                                        <option value={0}>0% - Belum Mulai</option>
                                        <option value={25}>25% - Riset Awal</option>
                                        <option value={50}>50% - Setengah Selesai</option>
                                        <option value={75}>75% - Finishing Akhir</option>
                                        <option value={100}>100% - Tuntas & Kumpul</option>
                                    </select>
                                </div>
                                <ProgressIndicator percent={a.progress} />
                            </div>
                        </div>
                    );
                })}
                <div style={{ height: 32 }} />
            </div>
        </div>
    );
}
