// src/components/shared/UI.jsx
import React from 'react';

/* ── BUTTON ── */
export function Btn({ children, variant = 'primary', size = 'md', loading, onClick, type = 'button', style = {}, disabled }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7,
    border: 'none', borderRadius: 'var(--radius-sm)',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    fontFamily: 'inherit', fontWeight: 600, letterSpacing: '0.01em',
    transition: 'all 0.18s ease', opacity: disabled || loading ? 0.6 : 1,
    whiteSpace: 'nowrap', flexShrink: 0, lineHeight: 1,
  };
  const sizes = {
    sm: { fontSize: '0.75rem', padding: '0 14px', height: 32 },
    md: { fontSize: '0.84rem', padding: '0 20px', height: 40 },
    lg: { fontSize: '0.9rem',  padding: '0 28px', height: 48 },
  };
  const variants = {
    primary:   { background: 'var(--primary)',    color: '#fff',           boxShadow: '0 2px 8px rgba(14,165,233,0.28)' },
    secondary: { background: 'transparent',       color: 'var(--primary)', border: '1.5px solid var(--primary)' },
    danger:    { background: 'var(--danger-bg)',  color: 'var(--danger)',  border: '1px solid rgba(220,38,38,0.22)' },
    ghost:     { background: 'transparent',       color: 'var(--muted)',   border: '1px solid var(--border)' },
    dark:      { background: 'var(--dark)',        color: '#fff',           boxShadow: 'var(--shadow-sm)' },
  };
  const hovers = {
    primary:   { background: 'var(--primary-dk)', boxShadow: '0 4px 14px rgba(14,165,233,0.38)', transform: 'translateY(-1px)' },
    secondary: { background: 'var(--primary-lt)' },
    danger:    { background: 'rgba(220,38,38,0.13)' },
    ghost:     { background: 'var(--border-lt)', borderColor: 'var(--subtle)' },
    dark:      { background: 'var(--charcoal)' },
  };
  const onEnter = e => {
    if (disabled || loading) return;
    Object.assign(e.currentTarget.style, hovers[variant] || {});
  };
  const onLeave = e => {
    const v = variants[variant] || {};
    e.currentTarget.style.background  = v.background  || '';
    e.currentTarget.style.boxShadow   = v.boxShadow   || '';
    e.currentTarget.style.transform   = '';
    e.currentTarget.style.borderColor = '';
  };
  return (
    <button type={type} disabled={disabled || loading} onClick={onClick}
      style={{ ...base, ...sizes[size], ...variants[variant], ...style }}
      onMouseEnter={onEnter} onMouseLeave={onLeave}>
      {loading && <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />}
      {children}
    </button>
  );
}

/* ── BADGE ── */
export function Badge({ children }) {
  const map = {
    'Veg':           { background: 'rgba(22,163,74,0.1)',   color: '#16A34A', border: '1px solid rgba(22,163,74,0.2)' },
    'Non-Veg':       { background: 'rgba(220,38,38,0.1)',   color: '#DC2626', border: '1px solid rgba(220,38,38,0.2)' },
    'Vegan':         { background: 'rgba(101,163,13,0.1)',  color: '#65A30D', border: '1px solid rgba(101,163,13,0.2)' },
    'Pending':       { background: 'rgba(217,119,6,0.1)',   color: '#B45309' },
    'In Discussion': { background: 'rgba(99,102,241,0.1)',  color: '#6366F1' },
    'Confirmed':     { background: 'rgba(22,163,74,0.1)',   color: '#16A34A' },
    'Cancelled':     { background: 'rgba(220,38,38,0.1)',   color: '#DC2626' },
    'Active':        { background: 'rgba(22,163,74,0.1)',   color: '#16A34A' },
    'Inactive':      { background: 'rgba(100,116,139,0.1)', color: '#64748B' },
  };
  const s = map[children] || map['Veg'];
  return (
    <span style={{
      ...s, fontSize: '0.63rem', fontWeight: 700, letterSpacing: '0.06em',
      textTransform: 'uppercase', padding: '3px 8px', borderRadius: 4, whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

/* ── MODAL ── */
export function Modal({ open, onClose, title, children, width = 520 }) {
  if (!open) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 500, display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(6px)',
      padding: 16, animation: 'fadeIn 0.2s ease',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: '#fff', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: width,
        maxHeight: '92vh', overflowY: 'auto', boxShadow: 'var(--shadow-xl)',
        animation: 'fadeUp 0.25s ease',
      }}>
        <div style={{
          padding: '18px 24px', borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          position: 'sticky', top: 0, background: '#fff', zIndex: 1,
          borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0',
        }}>
          <h3 style={{ fontWeight: 700, color: 'var(--dark)', fontSize: '0.98rem', letterSpacing: '-0.01em' }}>{title}</h3>
          <button onClick={onClose} style={{
            background: 'var(--border-lt)', border: 'none', width: 28, height: 28,
            borderRadius: '50%', color: 'var(--muted)', cursor: 'pointer', fontSize: '1.1rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>×</button>
        </div>
        <div style={{ padding: '20px 24px 24px' }}>{children}</div>
      </div>
    </div>
  );
}

/* ── FIELD ── */
export function Field({ label, error, children, required }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{
          display: 'block', fontSize: '0.71rem', fontWeight: 600,
          letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--slate)', marginBottom: 6,
        }}>
          {label}{required && <span style={{ color: 'var(--danger)', marginLeft: 2 }}>*</span>}
        </label>
      )}
      {children}
      {error && <p style={{ fontSize: '0.74rem', color: 'var(--danger)', marginTop: 4 }}>⚠ {error}</p>}
    </div>
  );
}

const inputBase = {
  width: '100%', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)',
  padding: '10px 14px', fontSize: '0.875rem', outline: 'none', color: 'var(--dark)',
  background: '#fff', transition: 'border-color 0.15s, box-shadow 0.15s', lineHeight: 1.5,
};
const onFocus = e => Object.assign(e.target.style, { borderColor: 'var(--primary)', boxShadow: '0 0 0 3px rgba(14,165,233,0.12)' });
const onBlur  = e => Object.assign(e.target.style, { borderColor: 'var(--border)',  boxShadow: 'none' });

export const Input    = ({ ...p }) => <input    style={inputBase}                    {...p} onFocus={onFocus} onBlur={onBlur} />;
export const Textarea = ({ rows=3, ...p }) => <textarea rows={rows} style={{ ...inputBase, resize: 'vertical' }} {...p} onFocus={onFocus} onBlur={onBlur} />;
export const Select   = ({ children, ...p }) => (
  <select style={{
    ...inputBase, cursor: 'pointer', appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2364748B' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: 36,
  }} {...p} onFocus={onFocus} onBlur={onBlur}>{children}</select>
);

/* ── CONFIRM DIALOG ── */
export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Delete', danger = true }) {
  if (!open) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 600, display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(6px)', padding: 16,
    }}>
      <div style={{
        background: '#fff', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: 400,
        padding: '28px 28px 24px', boxShadow: 'var(--shadow-xl)', animation: 'fadeUp 0.2s ease',
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: '50%',
          background: danger ? 'var(--danger-bg)' : 'rgba(14,165,233,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 16, fontSize: '1.2rem',
        }}>{danger ? '⚠️' : 'ℹ️'}</div>
        <h3 style={{ fontWeight: 700, marginBottom: 8, color: 'var(--dark)', fontSize: '1rem' }}>{title || 'Confirm'}</h3>
        <p style={{ color: 'var(--muted)', fontSize: '0.875rem', lineHeight: 1.65, marginBottom: 24 }}>{message}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
          <Btn variant={danger ? 'danger' : 'primary'} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Btn>
        </div>
      </div>
    </div>
  );
}

/* ── PAGE HEADER ── */
export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
      marginBottom: 28, flexWrap: 'wrap', gap: 12,
    }}>
      <div>
        <h1 style={{ fontSize: 'clamp(1.15rem,2.5vw,1.45rem)', fontWeight: 700, color: 'var(--dark)', letterSpacing: '-0.02em', lineHeight: 1.2 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: '0.83rem', color: 'var(--muted)', marginTop: 4 }}>{subtitle}</p>}
      </div>
      {action && <div style={{ flexShrink: 0 }}>{action}</div>}
    </div>
  );
}

/* ── STAT CARD ── */
export function StatCard({ label, value, icon, color = 'var(--primary)', trend }) {
  return (
    <div style={{
      background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
      padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14,
      boxShadow: 'var(--shadow-sm)', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, width: 3, height: '100%', background: color, borderRadius: '3px 0 0 3px' }} />
      {icon && (
        <div style={{
          width: 42, height: 42, borderRadius: 'var(--radius-sm)', flexShrink: 0,
          background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
        }}>{icon}</div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '1.7rem', fontWeight: 700, color: 'var(--dark)', lineHeight: 1, fontFamily: 'Cormorant Garamond, serif' }}>{value ?? '—'}</div>
        <div style={{ fontSize: '0.74rem', color: 'var(--muted)', marginTop: 3, fontWeight: 500 }}>{label}</div>
        {trend !== undefined && (
          <div style={{ fontSize: '0.71rem', color: trend > 0 ? 'var(--success)' : 'var(--danger)', marginTop: 3, fontWeight: 600 }}>
            {trend > 0 ? '▲' : '▼'} {Math.abs(trend)} this month
          </div>
        )}
      </div>
    </div>
  );
}

/* ── EMPTY STATE ── */
export function EmptyState({ icon = '📭', title, subtitle, action }) {
  return (
    <div style={{
      textAlign: 'center', padding: '60px 24px', background: '#fff',
      borderRadius: 'var(--radius-md)', border: '1px solid var(--border)',
    }}>
      <div style={{
        width: 60, height: 60, borderRadius: '50%', background: 'var(--border-lt)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.6rem', margin: '0 auto 14px',
      }}>{icon}</div>
      <div style={{ fontWeight: 600, color: 'var(--dark)', fontSize: '0.95rem', marginBottom: 6 }}>{title}</div>
      {subtitle && <p style={{ fontSize: '0.84rem', color: 'var(--muted)', lineHeight: 1.65, maxWidth: 300, margin: '0 auto 20px' }}>{subtitle}</p>}
      {action}
    </div>
  );
}

/* ── LOADING ── */
export function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: 14 }}>
      <span className="spinner" style={{ width: 34, height: 34, borderWidth: 3 }} />
      <p style={{ color: 'var(--muted)', fontSize: '0.875rem', fontWeight: 500 }}>{message}</p>
    </div>
  );
}
