import React from 'react';

export const Button = ({
  children,
  variant = 'primary', // primary (red CTA) | secondary (blue) | outline (blue outline) | ghost | surface | white
  size = 'md', // sm | md | lg
  icon: IconComponent,
  iconPosition = 'left',
  className = '',
  isLoading = false,
  disabled = false,
  ...props
}) => {
  const baseStyles = "inline-flex items-center justify-center font-bold rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 touch-target disabled:opacity-50 disabled:cursor-not-allowed active:scale-95";

  const variants = {
    primary: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-md",
    secondary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-600 shadow-md",
    outline: "border-2 border-blue-600 text-blue-700 hover:bg-blue-50 focus:ring-blue-600",
    outlineWhite: "border-2 border-white text-white hover:bg-white/10 focus:ring-white",
    ghost: "bg-transparent text-slate-800 hover:bg-slate-100 focus:ring-blue-600",
    surface: "bg-slate-100 text-slate-900 hover:bg-slate-200 focus:ring-blue-600 border border-slate-200",
    white: "bg-white text-blue-900 hover:bg-slate-50 shadow-md focus:ring-white"
  };

  const sizes = {
    sm: "px-4 py-1.5 text-xs h-[36px]",
    md: "px-6 py-2.5 text-sm h-[44px]",
    lg: "px-8 py-3.5 text-base h-[52px]"
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="material-symbols-outlined animate-spin text-xl mr-2">progress_activity</span>
      ) : IconComponent && iconPosition === 'left' ? (
        <span className="material-symbols-outlined text-xl mr-2">{IconComponent}</span>
      ) : null}
      
      {children}

      {!isLoading && IconComponent && iconPosition === 'right' ? (
        <span className="material-symbols-outlined text-xl ml-2">{IconComponent}</span>
      ) : null}
    </button>
  );
};
