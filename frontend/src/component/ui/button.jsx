import React from 'react';

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  children, 
  ...props 
}) {
  const variantClass = {
    primary: 'button-primary',
    outline: 'button-outline',
    ghost: 'button-ghost',
    green: 'button-green',
  }[variant];

  const sizeClass = {
    sm: 'button-sm',
    md: '',
    lg: 'button-lg',
    icon: 'button-icon',
  }[size];

  return (
    <button 
      className={`button ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
