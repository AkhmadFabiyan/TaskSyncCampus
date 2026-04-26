import React from 'react';

export function Card({ children, className = '', style = {} }) {
    return (
        <div className={`glass ${className}`} style={{ padding: '20px', ...style }}>
            {children}
        </div>
    );
}
