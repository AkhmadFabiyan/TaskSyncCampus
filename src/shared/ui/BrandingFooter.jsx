import React from 'react';

export function BrandingFooter() {
    return (
        <footer style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, opacity: 0.6, flexShrink: 0 }}>
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.03em' }}>
                Dibuat oleh <strong style={{ color: 'var(--text-secondary)' }}>Hura Hura Team</strong>
            </p>
        </footer>
    );
}
