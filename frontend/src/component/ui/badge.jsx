import React from 'react';

export function Badge({ children, variant = 'gradient', className = '' }) {
  const variantClass = {
    gradient: 'badge-gradient',
    green: 'badge-green',
    outline: 'badge-outline',
  }[variant];

  return (
    <span className={`badge ${variantClass} ${className}`}>
      {children}
    </span>
  );
}
