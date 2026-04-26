import React, { useState } from 'react';
import { useAcademicStore } from '../../../store/useAcademicStore';
import { Button } from '../../../shared/ui/Button';

export function SemesterSetupModal() {
    const { isSemesterSetupDone, setSemesterStart } = useAcademicStore();
    const [date, setDate] = useState('');

    if (isSemesterSetupDone) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (date) setSemesterStart(date);
    };

    return (
        <div style={{
            position: 'fixed', inset: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            zIndex: 9999, backdropFilter: 'blur(8px)'
        }}>
            <div className="card" style={{ width: '90%', maxWidth: 400, textAlign: 'center' }}>
                <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: 'var(--primary)' }}>Selamat Datang di TaskSync!</h2>
                <p style={{ margin: '0 0 24px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                    Silakan masukkan tanggal kapan semester aktif Anda secara resmi dimulai. Ini digunakan untuk kalkulasi "Minggu ke-X".
                </p>
                <form onSubmit={handleSubmit} className="form-group">
                    <input type="date" required value={date} onChange={e => setDate(e.target.value)}
                        className="input-control" style={{ textAlign: 'center', marginBottom: 16 }} />
                    <Button type="submit" style={{ width: '100%', padding: 12, fontSize: '1rem' }}>Mulai Kelola Kuliah</Button>
                </form>
            </div>
        </div>
    );
}
