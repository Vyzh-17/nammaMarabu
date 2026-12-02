import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function Button({ className, variant = 'primary', size = 'md', children, ...props }) {
  const variants = {
    primary: 'bg-terracotta text-white hover:bg-terracotta-dark shadow-sm',
    secondary: 'bg-stone-900 text-white hover:bg-stone-800 shadow-sm',
    outline: 'border border-stone-300 bg-white text-stone-800 hover:bg-sand',
    ghost: 'text-stone-700 hover:bg-sand',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-sm',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn('rounded-2xl border border-stone-200/90 bg-white shadow-sm', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({ className, variant = 'default', children }) {
  const styles = {
    default: 'bg-sand text-stone-800 border-stone-200',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-rose-50 text-rose-800 border-rose-200',
    info: 'bg-indigoCraft/10 text-indigoCraft border-indigoCraft/20',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Input({ className, label, error, ...props }) {
  return (
    <div className="space-y-1">
      {label && <label className="block text-xs font-semibold text-stone-700">{label}</label>}
      <input
        className={cn(
          'w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-terracotta focus:outline-none',
          error && 'border-rose-400',
          className
        )}
        {...props}
      />
      {error && <p className="text-[11px] text-rose-600">{error}</p>}
    </div>
  );
}

export function Textarea({ className, label, error, ...props }) {
  return (
    <div className="space-y-1">
      {label && <label className="block text-xs font-semibold text-stone-700">{label}</label>}
      <textarea
        className={cn(
          'w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-terracotta focus:outline-none',
          error && 'border-rose-400',
          className
        )}
        {...props}
      />
      {error && <p className="text-[11px] text-rose-600">{error}</p>}
    </div>
  );
}

export function Select({ className, label, children, ...props }) {
  return (
    <div className="space-y-1">
      {label && <label className="block text-xs font-semibold text-stone-700">{label}</label>}
      <select
        className={cn(
          'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-terracotta focus:outline-none',
          className
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
