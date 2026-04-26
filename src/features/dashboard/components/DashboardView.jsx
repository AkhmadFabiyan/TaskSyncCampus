import React from 'react';
import { MissionBoard } from '../../missions/components/MissionBoard';
import { TimelineView } from '../../timeline/components/TimelineView';

export function DashboardView() {
    return (
        <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' }}>
            <header style={{ marginBottom: '40px', textAlign: 'center' }}>
                <h1 style={{ margin: 0, fontSize: '3rem', fontWeight: 800, background: 'linear-gradient(to right, var(--primary), var(--accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    TaskSync Campus
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>Advanced Mission & Timeline Tracking</p>
            </header>

            <main style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '24px' }}>
                <MissionBoard />
                <TimelineView />
            </main>
        </div>
    );
}
