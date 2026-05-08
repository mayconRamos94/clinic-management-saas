import { useState, useEffect, useCallback } from 'react';
import { format, addDays, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import api from '../services/api';
import { Card, StatusBadge, SourceBadge, Button } from '../components/ui';
import toast from 'react-hot-toast';
import NewAppointmentModal from '../components/NewAppointmentModal';

const STATUS_NEXT = { SCHEDULED: 'CONFIRMED', CONFIRMED: 'COMPLETED' };
const STATUS_NEXT_LABEL = { SCHEDULED: 'Confirmar', CONFIRMED: 'Concluir' };

export default function Agenda() {
  const [date, setDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const dateStr = format(date, 'yyyy-MM-dd');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/appointments?date=${dateStr}`);
      setAppointments(data);
    } catch { toast.error('Erro ao carregar agenda'); }
    finally { setLoading(false); }
  }, [dateStr]);

  useEffect(() => { load(); }, [load]);

  const advance = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      toast.success('Status atualizado!');
      load();
    } catch { toast.error('Erro ao atualizar'); }
  };

  const cancel = async (id) => {
    if (!confirm('Cancelar este agendamento?')) return;
    try {
      await api.delete(`/appointments/${id}`, { data: { reason: 'Cancelado pela recepção' } });
      toast.success('Cancelado');
      load();
    } catch { toast.error('Erro ao cancelar'); }
  };

  const fmtTime = t => t?.slice(0, 5);
  const weekday = format(date, "EEEE, d 'de' MMMM", { locale: ptBR });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Agenda</h1>
          <p style={{ fontSize: 13, color: 'var(--muted)', textTransform: 'capitalize' }}>{weekday}</p>
        </div>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          <Plus size={14} /> Novo agendamento
        </Button>
      </div>

      {/* Date nav */}
      <Card style={{ marginBottom: 16 }} padding="12px 16px">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setDate(d => subDays(d, 1))}
            style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '5px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <ChevronLeft size={15} color="var(--muted)" />
          </button>
          <input type="date" value={dateStr}
            onChange={e => setDate(new Date(e.target.value + 'T12:00:00'))}
            style={{ padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'inherit', fontSize: 13, outline: 'none', cursor: 'pointer' }} />
          <button onClick={() => setDate(d => addDays(d, 1))}
            style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '5px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <ChevronRight size={15} color="var(--muted)" />
          </button>
          <button onClick={() => setDate(new Date())}
            style={{ fontSize: 12, color: 'var(--accent)', background: 'var(--accent-bg)', border: '1px solid var(--accent-border)', padding: '5px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500 }}>
            Hoje
          </button>
          <span style={{ fontSize: 13, color: 'var(--muted)', marginLeft: 8 }}>
            {appointments.length} consulta{appointments.length !== 1 ? 's' : ''}
          </span>
        </div>
      </Card>

      {/* Appointments */}
      {loading ? (
        <div style={{ padding: 48, textAlign: 'center', color: 'var(--muted)' }}>Carregando...</div>
      ) : appointments.length === 0 ? (
        <Card>
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>📅</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Nenhuma consulta neste dia</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16 }}>Agende uma consulta ou aguarde agendamentos online</div>
            <Button variant="primary" size="sm" onClick={() => setShowModal(true)}>
              <Plus size={13} /> Novo agendamento
            </Button>
          </div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {appointments.map(a => (
            <Card key={a.id} padding="16px 20px">
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>

                {/* Time */}
                <div style={{ textAlign: 'center', minWidth: 52, flexShrink: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmtTime(a.startTime)}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted-light)' }}>{fmtTime(a.endTime)}</div>
                </div>

                <div style={{ width: 1, height: 40, background: 'var(--border)', flexShrink: 0 }} />

                {/* Patient info */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{a.patientName}</span>
                    <StatusBadge status={a.status} size="sm" />
                    <SourceBadge source={a.source} />
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {a.patientPhone} · {a.professionalName}
                    {a.serviceName && ` · ${a.serviceName}`}
                    {a.durationMinutes && ` (${a.durationMinutes}min)`}
                  </div>
                  {a.notes && (
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4, fontStyle: 'italic' }}>
                      "{a.notes}"
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  {STATUS_NEXT[a.status] && (
                    <Button variant="success" size="sm" onClick={() => advance(a.id, STATUS_NEXT[a.status])}>
                      {STATUS_NEXT_LABEL[a.status]}
                    </Button>
                  )}
                  {a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && (
                    <Button variant="danger" size="sm" onClick={() => cancel(a.id)}>Cancelar</Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showModal && (
        <NewAppointmentModal
          defaultDate={dateStr}
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); load(); }}
        />
      )}
    </div>
  );
}
