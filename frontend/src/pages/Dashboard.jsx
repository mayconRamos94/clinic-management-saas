import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar, Users, Clock, CheckCircle, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { Card, StatusBadge, SourceBadge } from '../components/ui';

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <Card style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 44, height: 44, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={19} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500, marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1, color }}>{value ?? '—'}</div>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard').then(r => setData(r.data)).catch(() => {});
  }, []);

  const today = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR });
  const fmtTime = t => t?.slice(0, 5);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Dashboard</h1>
        <p style={{ fontSize: 13, color: 'var(--muted)', textTransform: 'capitalize' }}>{today}</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 24 }}>
        <StatCard icon={Calendar} label="Consultas hoje" value={data?.todayAppointments} color="var(--accent)" bg="var(--accent-bg)" />
        <StatCard icon={Clock} label="Agendadas (total)" value={data?.scheduledTotal} color="var(--warning)" bg="var(--warning-bg)" />
        <StatCard icon={Users} label="Pacientes" value={data?.totalPatients} color="var(--purple)" bg="var(--purple-bg)" />
        <StatCard icon={CheckCircle} label="Concluídas hoje" value={data?.todaySchedule?.filter(a => a.status === 'COMPLETED').length ?? 0} color="var(--success)" bg="var(--success-bg)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Today's schedule */}
        <Card padding="0">
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Calendar size={14} color="var(--accent)" /> Agenda de hoje
            </span>
            <button onClick={() => navigate('/agenda')} style={{ fontSize: 11, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
              Ver agenda →
            </button>
          </div>
          {!data?.todaySchedule?.length ? (
            <div style={{ padding: '36px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>Nenhuma consulta hoje</div>
          ) : data.todaySchedule.map(a => (
            <div key={a.id} onClick={() => navigate(`/agenda`)}
              style={{ padding: '11px 18px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'background 0.1s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div>
                <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 2 }}>{a.patientName}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{fmtTime(a.startTime)} · {a.professionalName}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <StatusBadge status={a.status} size="sm" />
                <ChevronRight size={13} color="var(--muted-light)" />
              </div>
            </div>
          ))}
        </Card>

        {/* Upcoming */}
        <Card padding="0">
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Clock size={14} color="var(--warning)" /> Próximos agendamentos
            </span>
          </div>
          {!data?.upcomingAppointments?.length ? (
            <div style={{ padding: '36px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>Nenhum agendamento futuro</div>
          ) : data.upcomingAppointments.slice(0, 8).map(a => (
            <div key={a.id}
              style={{ padding: '11px 18px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 2 }}>{a.patientName}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                  {format(new Date(a.appointmentDate + 'T12:00'), 'dd/MM', { locale: ptBR })} às {fmtTime(a.startTime)} · {a.professionalName}
                </div>
              </div>
              <SourceBadge source={a.source} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
