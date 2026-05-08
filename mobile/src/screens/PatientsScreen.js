import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TextInput, RefreshControl, TouchableOpacity } from 'react-native';
import api from '../../services/api';
import { Card, EmptyState } from '../../components';
import { colors, spacing, radius, typography } from '../../theme';

export default function PatientsScreen() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (s = '') => {
    try {
      const { data } = await api.get(`/patients${s ? `?search=${encodeURIComponent(s)}` : ''}`);
      setPatients(data);
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search, load]);

  const onRefresh = async () => { setRefreshing(true); await load(search); setRefreshing(false); };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Search */}
      <View style={{ backgroundColor: colors.white, padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bg, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md }}>
          <Text style={{ fontSize: 16, marginRight: spacing.sm }}>🔍</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar por nome ou telefone..."
            placeholderTextColor={colors.mutedLight}
            style={{ flex: 1, paddingVertical: spacing.md, fontSize: typography.md, color: colors.text }}
            autoCorrect={false}
            autoCapitalize="none"
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.lg }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <Text style={{ fontSize: typography.sm, color: colors.muted, marginBottom: spacing.md }}>
          {patients.length} paciente{patients.length !== 1 ? 's' : ''}
        </Text>

        {patients.length === 0 ? (
          <Card>
            <EmptyState emoji="👤" title="Nenhum paciente" subtitle="Os pacientes aparecerão aqui após o primeiro agendamento" />
          </Card>
        ) : patients.map(p => (
          <Card key={p.id} style={{ marginBottom: spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              {/* Avatar */}
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryLight, borderWidth: 1.5, borderColor: colors.primaryBorder, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Text style={{ fontSize: typography.lg, fontWeight: '700', color: colors.primary }}>
                  {p.name.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: typography.base, fontWeight: '600', color: colors.text, marginBottom: 2 }}>{p.name}</Text>
                <Text style={{ fontSize: typography.sm, color: colors.muted }}>📱 {p.phone}</Text>
                {p.email && <Text style={{ fontSize: typography.sm, color: colors.muted }}>✉️ {p.email}</Text>}
                {p.notes && (
                  <View style={{ marginTop: spacing.sm, backgroundColor: colors.warningLight, borderRadius: radius.sm, padding: spacing.sm }}>
                    <Text style={{ fontSize: typography.xs, color: colors.warning }}>{p.notes}</Text>
                  </View>
                )}
              </View>
            </View>
          </Card>
        ))}

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  );
}
