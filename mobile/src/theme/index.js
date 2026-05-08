export const colors = {
  // Brand
  primary: '#2563eb',
  primaryLight: '#eff6ff',
  primaryBorder: '#bfdbfe',
  primaryDark: '#1d4ed8',

  // Status
  success: '#059669',
  successLight: '#ecfdf5',
  successBorder: '#a7f3d0',
  warning: '#d97706',
  warningLight: '#fffbeb',
  warningBorder: '#fde68a',
  danger: '#dc2626',
  dangerLight: '#fef2f2',
  dangerBorder: '#fecaca',
  purple: '#7c3aed',
  purpleLight: '#f5f3ff',

  // Neutrals
  bg: '#f4f6f9',
  white: '#ffffff',
  border: '#e2e8f0',
  borderLight: '#f1f5f9',
  text: '#0f172a',
  text2: '#334155',
  muted: '#64748b',
  mutedLight: '#94a3b8',
};

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
};

export const radius = {
  sm: 6, md: 10, lg: 14, xl: 20, full: 999,
};

export const typography = {
  xs: 11, sm: 12, md: 13, base: 14, lg: 16, xl: 18, xxl: 22, xxxl: 28,
};

export const STATUS_CONFIG = {
  SCHEDULED:  { label: 'Agendado',    color: '#2563eb', bg: '#eff6ff' },
  CONFIRMED:  { label: 'Confirmado',  color: '#059669', bg: '#ecfdf5' },
  COMPLETED:  { label: 'Realizado',   color: '#64748b', bg: '#f8fafc' },
  CANCELLED:  { label: 'Cancelado',   color: '#dc2626', bg: '#fef2f2' },
  NO_SHOW:    { label: 'Não compareceu', color: '#d97706', bg: '#fffbeb' },
};
