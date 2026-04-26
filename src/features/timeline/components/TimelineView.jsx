import React from 'react';
import { useMissionStore } from '../../../store/useMissionStore';
import { Card } from '../../../shared/ui/Card';

export function TimelineView() {
    const missions = useMissionStore(state => state.missions);

    // Flatten and sort sub-missions
    const allSubMissions = missions.flatMap(m =>
        m.subMissions.map(sm => ({ ...sm, missionTitle: m.title, missionId: m.id }))
    ).sort((a, b) => a.id.localeCompare(b.id));

    const toggleSub = useMissionStore(state => state.updateSubMission);

    return (
        <Card>
            <h2 style={{ marginTop: 0 }}>Timeline Nodes</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
                Daily auto-generated breakdown
            </p>

            {allSubMissions.length === 0 && (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No active timeline nodes.
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {allSubMissions.map(sm => (
                    <div key={sm.id} style={{
                        display: 'flex', alignItems: 'center', gap: '12px',
                        padding: '12px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px',
                        borderLeft: `4px solid ${sm.isCompleted ? 'var(--easy-color)' : 'var(--primary)'}`
                    }}>
                        <input
                            type="checkbox"
                            checked={sm.isCompleted}
                            onChange={(e) => toggleSub(sm.missionId, sm.id, e.target.checked)}
                            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        />
                        <div>
                            <div style={{ fontWeight: '600', textDecoration: sm.isCompleted ? 'line-through' : 'none', color: sm.isCompleted ? 'var(--text-secondary)' : '#fff' }}>
                                {sm.title}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                Mission: {sm.missionTitle}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
}
