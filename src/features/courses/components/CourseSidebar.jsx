import React, { useState } from 'react';
import { useAcademicStore } from '../../../store/useAcademicStore';
import { Button } from '../../../shared/ui/Button';

const DAY_MAP = { Senin: 'Monday', Selasa: 'Tuesday', Rabu: 'Wednesday', Kamis: 'Thursday', Jumat: 'Friday', Sabtu: 'Saturday', Minggu: 'Sunday' };
const DAY_REVERSE = Object.fromEntries(Object.entries(DAY_MAP).map(([k, v]) => [v, k]));
const HARI = Object.keys(DAY_MAP);

export function CourseSidebar({ selectedCourseId, onSelectCourse }) {
    const { courses, addCourse, deleteCourse } = useAcademicStore();
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState({ name: '', lecturer: '', day: 'Monday', time: '' });

    const handleAdd = (e) => {
        e.preventDefault();
        if (!form.name || !form.time) return;
        addCourse(form);
        setForm({ name: '', lecturer: '', day: 'Monday', time: '' });
        setModalOpen(false);
    };

    return (
        <div className="sidebar-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--primary)' }}>Mata Kuliah</h2>
                <Button onClick={() => setModalOpen(true)} style={{ padding: '6px 12px', fontSize: '0.85rem' }}>+ Baru</Button>
            </div>

            {modalOpen && (
                <div className="drawer-overlay">
                    <div className="card" style={{ width: '90%', maxWidth: 400, zIndex: 102, background: 'var(--bg-dark)' }}>
                        <h3 style={{ margin: '0 0 16px', fontSize: '1.2rem', color: 'var(--primary)' }}>Tambah Mata Kuliah</h3>
                        <form onSubmit={handleAdd} className="form-group">
                            <input className="input-control" required placeholder="Nama Mata Kuliah" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                            <input className="input-control" placeholder="Nama Dosen" value={form.lecturer} onChange={e => setForm({ ...form, lecturer: e.target.value })} />
                            <div className="form-row">
                                <select className="input-control" value={form.day} onChange={e => setForm({ ...form, day: e.target.value })}>
                                    {HARI.map(h => <option key={h} value={DAY_MAP[h]}>{h}</option>)}
                                </select>
                                <input className="input-control" required type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} />
                            </div>
                            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                                <Button type="button" variant="danger" onClick={() => setModalOpen(false)}>Batal</Button>
                                <Button type="submit" style={{ flex: 1 }}>Simpan Data</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                {courses.length === 0 && <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', margin: '20px 0' }}>Belum ada mata kuliah tersimpan.</span>}

                {courses.map(c => {
                    const active = selectedCourseId === c.id;
                    return (
                        <div key={c.id} className="card card-sm" onClick={() => onSelectCourse(c.id)}
                            style={{ cursor: 'pointer', background: active ? 'rgba(59,130,246,0.15)' : 'rgba(0,0,0,0.2)', borderLeft: `4px solid ${active ? 'var(--primary)' : 'transparent'}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h4 style={{ margin: '0 0 4px', fontSize: '1rem', color: active ? '#fff' : 'var(--text-secondary)' }}>{c.name}</h4>
                                <button onClick={e => { e.stopPropagation(); deleteCourse(c.id); if (active) onSelectCourse(null); }}
                                    style={{ background: 'none', border: 'none', color: 'var(--hard-color)', cursor: 'pointer', fontSize: '1.2rem', padding: '0 4px' }}>×</button>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Dosen: {c.lecturer || '-'}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: 4, fontWeight: 'bold' }}>
                                {DAY_REVERSE[c.day] || c.day} • {c.time}
                            </div>
                        </div>
                    );
                })}
                <div style={{ height: 32 }} />
            </div>
        </div>
    );
}
