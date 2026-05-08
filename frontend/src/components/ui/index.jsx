// ── STATUS BADGE ──────────────────────────────────
const STATUS_MAP = {
  SCHEDULED:  { label: 'Agendado',   color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  CONFIRMED:  { label: 'Confirmado', color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
  COMPLETED:  { label: 'Realizado',  color: '#64748b', bg: '#f8fafc', border: '#e2e8f0' },
  CANCELLED:  { label: 'Cancelado',  color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  NO_SHOW:    { label: 'Não veio',   color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
};

export function StatusBadge({ status, size = 'md' }) {
  const cfg = STATUS_MAP[status] || STATUS_MAP.SCHEDULED;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: size === 'sm' ? '2px 8px' : '4px 10px',
      borderRadius: 100, fontSize: size === 'sm' ? 11 : 12,
      fontWeight: 600, color: cfg.color,
      background: cfg.bg, border: `1px solid ${cfg.border}`,
      whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: cfg.color }} />
      {cfg.label}
    </span>
  );
}

// ── SOURCE BADGE ─────────────────────────────────
export function SourceBadge({ source }) {
  const online = source === 'ONLINE';
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 100,
      background: online ? '#f5f3ff' : '#f8fafc',
      color: online ? '#7c3aed' : '#64748b',
      border: `1px solid ${online ? '#ddd6fe' : '#e2e8f0'}`,
      letterSpacing: '0.04em',
    }}>
      {online ? '🌐 Online' : '📋 Manual'}
    </span>
  );
}

// ── CARD ─────────────────────────────────────────
export function Card({ children, style = {}, padding = '20px', onClick }) {
  return (
    <div onClick={onClick} style={{
      background: 'var(--white)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)',
      padding, cursor: onClick ? 'pointer' : undefined,
      transition: onClick ? 'box-shadow 0.15s' : undefined,
      ...style,
    }}
      onMouseEnter={onClick ? e => e.currentTarget.style.boxShadow = 'var(--shadow-md)' : undefined}
      onMouseLeave={onClick ? e => e.currentTarget.style.boxShadow = 'var(--shadow)' : undefined}
    >
      {children}
    </div>
  );
}

// ── BUTTON ────────────────────────────────────────
export function Button({ children, onClick, type = 'button', variant = 'primary',
  size = 'md', disabled, loading, style = {}, fullWidth }) {
  const sizes = { sm: { padding: '5px 12px', fontSize: 12 }, md: { padding: '8px 16px', fontSize: 13 }, lg: { padding: '11px 22px', fontSize: 14 } };
  const variants = {
    primary: { background: 'var(--accent)', color: '#fff', border: 'none' },
    ghost:   { background: 'transparent', color: 'var(--muted)', border: '1px solid var(--border)' },
    danger:  { background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger-border)' },
    success: { background: 'var(--success-bg)', color: 'var(--success)', border: '1px solid var(--success-border)' },
    dark:    { background: 'var(--text)', color: '#fff', border: 'none' },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        gap: 6, borderRadius: 'var(--radius-sm)', fontFamily: 'inherit',
        fontWeight: 500, cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.6 : 1, transition: 'all 0.15s',
        width: fullWidth ? '100%' : undefined,
        ...sizes[size], ...variants[variant], ...style,
      }}>
      {loading ? '...' : children}
    </button>
  );
}

// ── INPUT ─────────────────────────────────────────
export function Input({ label, value, onChange, type = 'text', placeholder,
  required, error, hint, name, disabled, as = 'input', rows = 3, options = [], style = {} }) {
  const inputStyle = {
    width: '100%', padding: '8px 11px',
    border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
    borderRadius: 'var(--radius-sm)', fontFamily: 'inherit', fontSize: 13,
    color: 'var(--text)', background: disabled ? 'var(--bg)' : 'var(--white)',
    outline: 'none', transition: 'border-color 0.15s',
  };
  const Tag = as === 'textarea' ? 'textarea' : as === 'select' ? 'select' : 'input';
  return (
    <div style={{ marginBottom: 12, ...style }}>
      {label && (
        <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--muted)', marginBottom: 4 }}>
          {label}{required && <span style={{ color: 'var(--accent)', marginLeft: 2 }}>*</span>}
        </label>
      )}
      <Tag name={name} type={type} value={value} onChange={onChange}
        placeholder={placeholder} required={required} disabled={disabled} rows={rows}
        style={{ ...inputStyle, ...(as === 'textarea' ? { resize: 'vertical', minHeight: 72 } : {}) }}
        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--danger)' : 'var(--border)'}>
        {as === 'select' && options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </Tag>
      {hint && !error && <p style={{ fontSize: 11, color: 'var(--muted-light)', marginTop: 3 }}>{hint}</p>}
      {error && <p style={{ fontSize: 11, color: 'var(--danger)', marginTop: 3 }}>{error}</p>}
    </div>
  );
}
