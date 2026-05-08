import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Card, StatCard, SectionHeader, StatusBadge, EmptyState } from '../../components';
import { colors, spacing, radius, typography } from '../../theme';

export default function DashboardScreen({ navigation }) {
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const { clinic } = useAuth();

  const load = useCallback(async () => {
    try {
      const { data: d } = await api.get('/dashboard');
      setData(d);
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const fmtTime = t => t?.slice(0, 5);
  const today = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing.lg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {/* Header */}
      <View style={{ marginBottom: spacing.xl }}>
        <Text style={{ fontSize: typography.xxl, fontWeight: '700', color: colors.text, marginBottom: 2 }}>
          Olá, {clinic?.name?.split(' ')[0]} 👋
        </Text>
        <Text style={{ fontSize: typography.md, color: colors.muted, textTransform: 'capitalize' }}>{today}</Text>
      </View>

      {/* Stats */}
      <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg }}>
        <StatCard label="Hoje" value={data?.todayAppointments} color={colors.primary} />
        <StatCard label="Agendadas" value={data?.scheduledTotal} color={colors.warning} />
        <StatCard label="Pacientes" value={data?.totalPatients} color={colors.purple} />
      </View>

      {/* Today schedule */}
      <SectionHeader title="Agenda de hoje" action="Ver tudo" onAction={() => navigation.navigate('AgendaTab')} />

      {!data?.todaySchedule?.length ? (
        <Card>
          <EmptyState emoji="📅" title="Nenhuma consulta hoje" />
        </Card>
      ) : data.todaySchedule.map(a => (
        <Card key={a.id} style={{ marginBottom: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>

            {/* Time */}
            <View style={{ alignItems: 'center', minWidth: 46 }}>
              <Text style={{ fontSize: typography.lg, fontWeight: '700', color: colors.text }}>{fmtTime(a.startTime)}</Text>
              <Text style={{ fontSize: typography.xs, color: colors.mutedLight }}>{fmtTime(a.endTime)}</Text>
            </View>

            <View style={{ width: 1, height: 36, backgroundColor: colors.border }} />

            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: typography.base, fontWeight: '600', color: colors.text, marginBottom: 3 }}>{a.patientName}</Text>
              <Text style={{ fontSize: typography.sm, color: colors.muted }}>
                {a.professionalName}{a.serviceName ? ` · ${a.serviceName}` : ''}
              </Text>
            </View>

            <StatusBadge status={a.status} />
          </View>
        </Card>
      ))}

      {/* Upcoming */}
      {data?.upcomingAppointments?.length > 0 && (
        <>
          <SectionHeader title="Próximos agendamentos" style={{ marginTop: spacing.lg }} />
          {data.upcomingAppointments.slice(0, 5).map(a => (
            <Card key={a.id} style={{ marginBottom: spacing.sm }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: typography.base, fontWeight: '600', color: colors.text, marginBottom: 2 }}>{a.patientName}</Text>
                  <Text style={{ fontSize: typography.sm, color: colors.muted }}>
                    {format(new Date(a.appointmentDate + 'T12:00'), "d/MM", { locale: ptBR })} às {fmtTime(a.startTime)} · {a.professionalName}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <StatusBadge status={a.status} />
                  {a.source === 'ONLINE' && (
                    <View style={{ backgroundColor: colors.purpleLight, paddingHorizontal: 7, paddingVertical: 2, borderRadius: radius.full }}>
                      <Text style={{ fontSize: 10, color: colors.purple, fontWeight: '700' }}>🌐 Online</Text>
                    </View>
                  )}
                </View>
              </View>
            </Card>
          ))}
        </>
      )}

      <View style={{ height: spacing.xxl }} />
    </ScrollView>
  );
}
