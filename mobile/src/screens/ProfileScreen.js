import { View, Text, ScrollView, TouchableOpacity, Alert, Linking } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components';
import { colors, spacing, radius, typography } from '../../theme';

function MenuItem({ emoji, label, sublabel, onPress, danger }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderLight }}>
        <Text style={{ fontSize: 20, marginRight: spacing.md, width: 28, textAlign: 'center' }}>{emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: typography.base, fontWeight: '500', color: danger ? colors.danger : colors.text }}>{label}</Text>
          {sublabel && <Text style={{ fontSize: typography.sm, color: colors.muted, marginTop: 1 }}>{sublabel}</Text>}
        </View>
        <Text style={{ fontSize: 18, color: colors.mutedLight }}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { clinic, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja encerrar a sessão?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: logout },
    ]);
  };

  const publicLink = `${process.env.EXPO_PUBLIC_WEB_URL || 'https://sua-clinica.netlify.app'}/agendar/${clinic?.clinicSlug}`;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.lg }}>

      {/* Clinic info */}
      <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
        <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primaryLight, borderWidth: 2, borderColor: colors.primaryBorder, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md }}>
          <Text style={{ fontSize: 32 }}>🏥</Text>
        </View>
        <Text style={{ fontSize: typography.xl, fontWeight: '700', color: colors.text, marginBottom: 2 }}>{clinic?.clinicName}</Text>
        <Text style={{ fontSize: typography.md, color: colors.muted }}>/{clinic?.clinicSlug}</Text>
      </View>

      {/* User card */}
      <Card style={{ marginBottom: spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: typography.xl, fontWeight: '700', color: colors.primary }}>{clinic?.name?.charAt(0)}</Text>
          </View>
          <View>
            <Text style={{ fontSize: typography.base, fontWeight: '600', color: colors.text }}>{clinic?.name}</Text>
            <Text style={{ fontSize: typography.sm, color: colors.muted }}>{clinic?.email}</Text>
            <View style={{ backgroundColor: colors.primaryLight, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.full, marginTop: 3, alignSelf: 'flex-start' }}>
              <Text style={{ fontSize: typography.xs, color: colors.primary, fontWeight: '600' }}>{clinic?.role}</Text>
            </View>
          </View>
        </View>
      </Card>

      {/* Link público */}
      <Card style={{ marginBottom: spacing.lg, backgroundColor: colors.successLight, borderColor: colors.successBorder }}>
        <Text style={{ fontSize: typography.sm, fontWeight: '600', color: colors.success, marginBottom: spacing.sm }}>
          🔗 Link de agendamento público
        </Text>
        <Text style={{ fontSize: typography.sm, color: colors.success, opacity: 0.8, marginBottom: spacing.md, lineHeight: 18 }}>
          {publicLink}
        </Text>
        <TouchableOpacity
          onPress={() => Alert.alert('Link', publicLink, [{ text: 'OK' }])}
          style={{ backgroundColor: colors.success, borderRadius: radius.md, padding: spacing.sm, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: '600', fontSize: typography.sm }}>Ver link completo</Text>
        </TouchableOpacity>
      </Card>

      {/* Menu */}
      <Card style={{ marginBottom: spacing.lg }}>
        <MenuItem emoji="📅" label="Agenda do dia" onPress={() => {}} sublabel="Ver consultas de hoje" />
        <MenuItem emoji="👥" label="Pacientes" onPress={() => {}} sublabel={`${clinic?.totalPatients || '—'} cadastrados`} />
        <MenuItem emoji="⚙️" label="Configurações da clínica" onPress={() => {}} />
      </Card>

      <Card>
        <MenuItem emoji="🚪" label="Sair da conta" onPress={handleLogout} danger />
      </Card>

      <View style={{ height: spacing.xxl }} />
    </ScrollView>
  );
}
