import React from 'react';

export function Button({ children, onClick, type = "button", variant = "primary", className = "", style = {} }) {
    return (
        <button type={type} onClick={onClick} className={`btn btn-${variant} ${className}`} style={style}>
            {children}
        </button>
    );
}
