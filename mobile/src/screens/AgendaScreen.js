import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { format, addDays, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import api from '../../services/api';
import { Card, StatusBadge, Button, EmptyState } from '../../components';
import { colors, spacing, radius, typography } from '../../theme';

const STATUS_NEXT = { SCHEDULED: 'CONFIRMED', CONFIRMED: 'COMPLETED' };
const STATUS_NEXT_LABEL = { SCHEDULED: 'Confirmar', CONFIRMED: 'Concluir' };

export default function AgendaScreen() {
  const [date, setDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const dateStr = format(date, 'yyyy-MM-dd');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/appointments?date=${dateStr}`);
      setAppointments(data);
    } catch {} finally { setLoading(false); }
  }, [dateStr]);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const advance = (id, status) => {
    Alert.alert('Confirmar', `Alterar status para "${STATUS_NEXT_LABEL[status]}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Confirmar', onPress: async () => {
        try {
          await api.patch(`/appointments/${id}/status`, { status: STATUS_NEXT[status] });
          load();
        } catch { Alert.alert('Erro', 'Não foi possível atualizar o status'); }
      }},
    ]);
  };

  const cancel = (id) => {
    Alert.alert('Cancelar agendamento', 'Tem certeza?', [
      { text: 'Não', style: 'cancel' },
      { text: 'Sim, cancelar', style: 'destructive', onPress: async () => {
        try {
          await api.delete(`/appointments/${id}`, { data: { reason: 'Cancelado pelo app' } });
          load();
        } catch { Alert.alert('Erro', 'Não foi possível cancelar'); }
      }},
    ]);
  };

  const fmtTime = t => t?.slice(0, 5);
  const weekday = format(date, "EEEE, d 'de' MMMM", { locale: ptBR });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>

      {/* Date navigator */}
      <View style={{ backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border, padding: spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm }}>
          <TouchableOpacity onPress={() => setDate(d => subDays(d, 1))}
            style={{ width: 36, height: 36, borderRadius: radius.md, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 18, color: colors.muted }}>‹</Text>
          </TouchableOpacity>

          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: typography.lg, fontWeight: '700', color: colors.text, textTransform: 'capitalize' }}>
              {weekday}
            </Text>
            <Text style={{ fontSize: typography.sm, color: colors.muted, marginTop: 1 }}>
              {appointments.length} consulta{appointments.length !== 1 ? 's' : ''}
            </Text>
          </View>

          <TouchableOpacity onPress={() => setDate(d => addDays(d, 1))}
            style={{ width: 36, height: 36, borderRadius: radius.md, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 18, color: colors.muted }}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => setDate(new Date())}
          style={{ alignSelf: 'center', backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.primaryBorder, paddingHorizontal: spacing.md, paddingVertical: 4, borderRadius: radius.full }}>
          <Text style={{ fontSize: typography.sm, color: colors.primary, fontWeight: '600' }}>Hoje</Text>
        </TouchableOpacity>
      </View>

      {/* Appointments list */}
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {loading ? (
          <EmptyState emoji="⏳" title="Carregando..." />
        ) : appointments.length === 0 ? (
          <Card>
            <EmptyState emoji="📅" title="Nenhuma consulta" subtitle="Sem agendamentos para este dia" />
          </Card>
        ) : appointments.map(a => (
          <Card key={a.id} style={{ marginBottom: spacing.md }}>

            {/* Header */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 }}>
                {/* Time block */}
                <View style={{ backgroundColor: colors.primaryLight, borderRadius: radius.md, padding: spacing.sm, alignItems: 'center', minWidth: 52 }}>
                  <Text style={{ fontSize: typography.lg, fontWeight: '800', color: colors.primary }}>{fmtTime(a.startTime)}</Text>
                  <Text style={{ fontSize: 10, color: colors.primary, opacity: 0.7 }}>{fmtTime(a.endTime)}</Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: typography.base, fontWeight: '700', color: colors.text, marginBottom: 2 }}>{a.patientName}</Text>
                  <Text style={{ fontSize: typography.sm, color: colors.muted }}>{a.patientPhone}</Text>
                </View>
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

            {/* Details */}
            <View style={{ backgroundColor: colors.bg, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg }}>
                <View>
                  <Text style={{ fontSize: typography.xs, color: colors.mutedLight, marginBottom: 2 }}>Profissional</Text>
                  <Text style={{ fontSize: typography.sm, fontWeight: '500', color: colors.text2 }}>{a.professionalName}</Text>
                </View>
                {a.serviceName && (
                  <View>
                    <Text style={{ fontSize: typography.xs, color: colors.mutedLight, marginBottom: 2 }}>Serviço</Text>
                    <Text style={{ fontSize: typography.sm, fontWeight: '500', color: colors.text2 }}>
                      {a.serviceName}{a.durationMinutes ? ` (${a.durationMinutes}min)` : ''}
                    </Text>
                  </View>
                )}
              </View>
              {a.notes && (
                <View style={{ marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border }}>
                  <Text style={{ fontSize: typography.sm, color: colors.muted, fontStyle: 'italic' }}>"{a.notes}"</Text>
                </View>
              )}
            </View>

            {/* Actions */}
            {(STATUS_NEXT[a.status] || (a.status !== 'CANCELLED' && a.status !== 'COMPLETED')) && (
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                {STATUS_NEXT[a.status] && (
                  <Button
                    title={`✓ ${STATUS_NEXT_LABEL[a.status]}`}
                    onPress={() => advance(a.id, a.status)}
                    variant="success"
                    size="sm"
                    style={{ flex: 1 }}
                  />
                )}
                {a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && (
                  <Button
                    title="Cancelar"
                    onPress={() => cancel(a.id)}
                    variant="danger"
                    size="sm"
                    style={{ flex: STATUS_NEXT[a.status] ? 0 : 1 }}
                  />
                )}
              </View>
            )}
          </Card>
        ))}

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  );
}
