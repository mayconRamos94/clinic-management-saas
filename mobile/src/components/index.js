import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, TextInput } from 'react-native';
import { colors, spacing, radius, typography, STATUS_CONFIG } from '../theme';

// ── STATUS BADGE ──────────────────────────────────
export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.SCHEDULED;
  return (
    <View style={{ backgroundColor: cfg.bg, paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.full, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: cfg.color }} />
      <Text style={{ fontSize: typography.xs, fontWeight: '600', color: cfg.color }}>{cfg.label}</Text>
    </View>
  );
}

// ── BUTTON ────────────────────────────────────────
export function Button({ title, onPress, variant = 'primary', size = 'md', loading, disabled, style }) {
  const variantStyle = {
    primary: { bg: colors.primary, text: '#fff' },
    ghost:   { bg: 'transparent', text: colors.muted, border: colors.border },
    danger:  { bg: colors.dangerLight, text: colors.danger },
    success: { bg: colors.successLight, text: colors.success },
  }[variant];

  const sizeStyle = {
    sm: { paddingVertical: 7, paddingHorizontal: 14, fontSize: typography.sm },
    md: { paddingVertical: 11, paddingHorizontal: 18, fontSize: typography.md },
    lg: { paddingVertical: 14, paddingHorizontal: 24, fontSize: typography.base },
  }[size];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[{
        backgroundColor: variantStyle.bg,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 6,
        opacity: disabled || loading ? 0.6 : 1,
        borderWidth: variantStyle.border ? 1 : 0,
        borderColor: variantStyle.border,
        paddingVertical: sizeStyle.paddingVertical,
        paddingHorizontal: sizeStyle.paddingHorizontal,
      }, style]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyle.text} size="small" />
      ) : (
        <Text style={{ color: variantStyle.text, fontWeight: '600', fontSize: sizeStyle.fontSize }}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

// ── CARD ─────────────────────────────────────────
export function Card({ children, style, onPress }) {
  const content = (
    <View style={[{
      backgroundColor: colors.white,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 2,
    }, style]}>
      {children}
    </View>
  );
  if (onPress) return <TouchableOpacity onPress={onPress} activeOpacity={0.85}>{content}</TouchableOpacity>;
  return content;
}

// ── STAT CARD ─────────────────────────────────────
export function StatCard({ label, value, color, bg }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 }}>
      <Text style={{ fontSize: typography.xs, color: colors.muted, fontWeight: '500', marginBottom: 6 }}>{label}</Text>
      <Text style={{ fontSize: 30, fontWeight: '700', color: color || colors.text, lineHeight: 34 }}>{value ?? '—'}</Text>
    </View>
  );
}

// ── SECTION HEADER ────────────────────────────────
export function SectionHeader({ title, action, onAction }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm, marginTop: spacing.lg }}>
      <Text style={{ fontSize: typography.base, fontWeight: '700', color: colors.text }}>{title}</Text>
      {action && (
        <TouchableOpacity onPress={onAction}>
          <Text style={{ fontSize: typography.sm, color: colors.primary, fontWeight: '500' }}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ── EMPTY STATE ───────────────────────────────────
export function EmptyState({ emoji, title, subtitle }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 48 }}>
      <Text style={{ fontSize: 36, marginBottom: 12 }}>{emoji}</Text>
      <Text style={{ fontSize: typography.lg, fontWeight: '600', color: colors.text, marginBottom: 4, textAlign: 'center' }}>{title}</Text>
      {subtitle && <Text style={{ fontSize: typography.md, color: colors.muted, textAlign: 'center', lineHeight: 20 }}>{subtitle}</Text>}
    </View>
  );
}
