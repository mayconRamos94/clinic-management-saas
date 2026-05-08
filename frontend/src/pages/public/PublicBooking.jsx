import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { format, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, CheckCircle, Calendar, Clock, User, Phone } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
});

const STEPS = ['profissional', 'servico', 'data', 'horario', 'dados', 'confirmado'];

export default function PublicBooking() {
  const { slug } = useParams();
  const [clinic, setClinic] = useState(null);
  const [professionals, setProfessionals] = useState([]);
  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(addDays(new Date(), 1));

  const [selection, setSelection] = useState({
    professional: null, service: null, date: null, slot: null,
    name: '', phone: '', email: '', notes: '',
  });

  useEffect(() => {
    publicApi.get(`/public/${slug}`).then(r => setClinic(r.data)).catch(() => {});
    publicApi.get(`/public/${slug}/professionals`).then(r => setProfessionals(r.data)).catch(() => {});
    publicApi.get(`/public/${slug}/services`).then(r => setServices(r.data)).catch(() => {});
  }, [slug]);

  useEffect(() => {
    if (!selection.professional || !selection.service || !selectedDate) { setSlots([]); return; }
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    publicApi.get(`/public/${slug}/slots?professionalId=${selection.professional.id}&date=${dateStr}&duration=${selection.service.durationMinutes}`)
      .then(r => setSlots(r.data))
      .catch(() => setSlots([]));
  }, [selection.professional, selection.service, selectedDate, slug]);

  const next = () => setStep(s => s + 1);
  const back = () => setStep(s => s - 1);

  const handleBook = async () => {
    setLoading(true);
    try {
      await publicApi.post(`/public/${slug}/book`, {
        professionalId: selection.professional.id,
        serviceId: selection.service.id,
        appointmentDate: format(selectedDate, 'yyyy-MM-dd'),
        startTime: selection.slot.startTime,
        patientName: selection.name,
        patientPhone: selection.phone,
        patientEmail: selection.email,
        notes: selection.notes,
      });
      setStep(5); // confirmado
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao agendar. Tente outro horário.');
    } finally { setLoading(false); }
  };

  const fmtTime = t => t?.slice(0, 5);

  if (!clinic) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f6f9' }}>
      <div style={{ color: '#64748b' }}>Carregando...</div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f4f6f9' }}>
      {/* Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 24px' }}>
        <div style={{ maxWidth: 600, margin: '0 auto', padding: '16px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{clinic.name}</div>
            {clinic.specialty && <div style={{ fontSize: 12, color: '#64748b' }}>{clinic.specialty}</div>}
          </div>
          {step < 5 && (
            <div style={{ display: 'flex', gap: 6 }}>
              {STEPS.slice(0, 5).map((_, i) => (
                <div key={i} style={{ width: 28, height: 4, borderRadius: 2, background: i <= step ? '#2563eb' : '#e2e8f0', transition: 'background 0.3s' }} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ maxWidth: 600, margin: '0 auto', padding: '28px 24px' }}>

        {/* STEP 0: Profissional */}
        {step === 0 && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Escolha o profissional</h2>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>Selecione com quem você quer ser atendido</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {professionals.map(p => (
                <div key={p.id} onClick={() => { setSelection(s => ({ ...s, professional: p })); next(); }}
                  style={{ background: '#fff', border: `2px solid ${selection.professional?.id === p.id ? '#2563eb' : '#e2e8f0'}`, borderRadius: 12, padding: '16px 18px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, transition: 'all 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#93c5fd'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = selection.professional?.id === p.id ? '#2563eb' : '#e2e8f0'}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: (p.calendarColor || '#2563eb') + '22', border: `2px solid ${p.calendarColor || '#2563eb'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: p.calendarColor || '#2563eb', flexShrink: 0 }}>
                    {p.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{p.title} {p.name}</div>
                    {p.specialty && <div style={{ fontSize: 12, color: '#64748b' }}>{p.specialty}</div>}
                    {p.bio && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3, lineHeight: 1.4 }}>{p.bio}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 1: Serviço */}
        {step === 1 && (
          <div>
            <button onClick={back} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748b', background: 'none', border: 'none', cursor: 'pointer', marginBottom: 20, fontFamily: 'inherit' }}>
              <ChevronLeft size={14} /> Voltar
            </button>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Escolha o serviço</h2>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>Com {selection.professional?.title} {selection.professional?.name}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {services.map(s => (
                <div key={s.id} onClick={() => { setSelection(prev => ({ ...prev, service: s })); next(); }}
                  style={{ background: '#fff', border: `2px solid ${selection.service?.id === s.id ? '#2563eb' : '#e2e8f0'}`, borderRadius: 12, padding: '16px 18px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#93c5fd'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = selection.service?.id === s.id ? '#2563eb' : '#e2e8f0'}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Clock size={11} /> {s.durationMinutes} minutos
                    </div>
                    {s.description && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3 }}>{s.description}</div>}
                  </div>
                  {s.price && (
                    <div style={{ fontWeight: 700, fontSize: 16, color: '#059669', flexShrink: 0 }}>
                      R$ {Number(s.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Data */}
        {step === 2 && (
          <div>
            <button onClick={back} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748b', background: 'none', border: 'none', cursor: 'pointer', marginBottom: 20, fontFamily: 'inherit' }}>
              <ChevronLeft size={14} /> Voltar
            </button>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Escolha a data</h2>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>{selection.service?.name} · {selection.service?.durationMinutes}min</p>

            {/* Date picker strip - next 14 days */}
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: 16 }}>
              {Array.from({ length: 14 }, (_, i) => addDays(new Date(), i + 1)).map(d => {
                const isSelected = format(d, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
                return (
                  <div key={d.toISOString()} onClick={() => setSelectedDate(d)}
                    style={{ flexShrink: 0, width: 60, padding: '10px 8px', borderRadius: 10, textAlign: 'center', cursor: 'pointer', border: `2px solid ${isSelected ? '#2563eb' : '#e2e8f0'}`, background: isSelected ? '#eff6ff' : '#fff', transition: 'all 0.15s' }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: isSelected ? '#2563eb' : '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {format(d, 'EEE', { locale: ptBR })}
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: isSelected ? '#2563eb' : '#1e293b', lineHeight: 1.4 }}>
                      {format(d, 'd')}
                    </div>
                    <div style={{ fontSize: 10, color: isSelected ? '#2563eb' : '#94a3b8' }}>
                      {format(d, 'MMM', { locale: ptBR })}
                    </div>
                  </div>
                );
              })}
            </div>

            <button onClick={next}
              style={{ width: '100%', padding: 12, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              Ver horários para {format(selectedDate, "d 'de' MMMM", { locale: ptBR })} <ChevronRight size={15} />
            </button>
          </div>
        )}

        {/* STEP 3: Horário */}
        {step === 3 && (
          <div>
            <button onClick={back} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748b', background: 'none', border: 'none', cursor: 'pointer', marginBottom: 20, fontFamily: 'inherit' }}>
              <ChevronLeft size={14} /> Voltar
            </button>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Escolha o horário</h2>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20, textTransform: 'capitalize' }}>
              {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
            </p>

            {slots.filter(s => s.available).length === 0 ? (
              <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '36px', textAlign: 'center' }}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>😔</div>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>Sem horários disponíveis</div>
                <div style={{ fontSize: 13, color: '#64748b', marginBottom: 16 }}>Tente outra data</div>
                <button onClick={back} style={{ padding: '8px 18px', background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500, fontSize: 13 }}>
                  Escolher outra data
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: 10 }}>
                {slots.map(s => {
                  const selected = selection.slot?.startTime === s.startTime;
                  return (
                    <button key={s.startTime} disabled={!s.available}
                      onClick={() => { setSelection(prev => ({ ...prev, slot: s, date: format(selectedDate, 'yyyy-MM-dd') })); next(); }}
                      style={{ padding: '12px 8px', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: s.available ? 'pointer' : 'not-allowed', fontFamily: 'inherit', transition: 'all 0.15s', border: `2px solid ${selected ? '#2563eb' : s.available ? '#e2e8f0' : '#f1f5f9'}`, background: selected ? '#2563eb' : s.available ? '#fff' : '#f8fafc', color: selected ? '#fff' : s.available ? '#1e293b' : '#cbd5e1', opacity: s.available ? 1 : 0.5 }}>
                      {fmtTime(s.startTime)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* STEP 4: Dados pessoais */}
        {step === 4 && (
          <div>
            <button onClick={back} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748b', background: 'none', border: 'none', cursor: 'pointer', marginBottom: 20, fontFamily: 'inherit' }}>
              <ChevronLeft size={14} /> Voltar
            </button>

            {/* Resumo */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '14px 16px', marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Resumo do agendamento</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: '#334155' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><User size={13} color="#2563eb" /> {selection.professional?.title} {selection.professional?.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Calendar size={13} color="#2563eb" />
                  {format(selectedDate, "d 'de' MMMM", { locale: ptBR })} às {fmtTime(selection.slot?.startTime)}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Clock size={13} color="#2563eb" /> {selection.service?.name} · {selection.service?.durationMinutes}min</div>
              </div>
            </div>

            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Seus dados</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {[
                { label: 'Nome completo', field: 'name', type: 'text', placeholder: 'Seu nome', required: true },
                { label: 'Telefone / WhatsApp', field: 'phone', type: 'tel', placeholder: '(11) 99999-9999', required: true },
                { label: 'Email', field: 'email', type: 'email', placeholder: 'email@exemplo.com' },
              ].map(({ label, field, type, placeholder, required }) => (
                <div key={field} style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#64748b', marginBottom: 4 }}>
                    {label}{required && <span style={{ color: '#2563eb', marginLeft: 2 }}>*</span>}
                  </label>
                  <input type={type} value={selection[field]} placeholder={placeholder}
                    onChange={e => setSelection(s => ({ ...s, [field]: e.target.value }))}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontFamily: 'inherit', fontSize: 13, outline: 'none' }}
                    onFocus={e => e.target.style.borderColor = '#2563eb'}
                    onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
                </div>
              ))}

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#64748b', marginBottom: 4 }}>Observações (opcional)</label>
                <textarea value={selection.notes} onChange={e => setSelection(s => ({ ...s, notes: e.target.value }))}
                  placeholder="Sintomas, preferências ou informações relevantes..."
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontFamily: 'inherit', fontSize: 13, outline: 'none', resize: 'vertical', minHeight: 72 }}
                  onFocus={e => e.target.style.borderColor = '#2563eb'}
                  onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
              </div>
            </div>

            <button onClick={handleBook} disabled={!selection.name || !selection.phone || loading}
              style={{ width: '100%', padding: 14, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, fontFamily: 'inherit', fontSize: 15, fontWeight: 600, cursor: !selection.name || !selection.phone ? 'not-allowed' : 'pointer', opacity: !selection.name || !selection.phone ? 0.6 : 1 }}>
              {loading ? 'Confirmando...' : 'Confirmar agendamento'}
            </button>
          </div>
        )}

        {/* STEP 5: Confirmado */}
        {step === 5 && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#ecfdf5', border: '2px solid #a7f3d0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <CheckCircle size={34} color="#059669" />
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Agendamento confirmado!</h2>
            <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24, lineHeight: 1.6 }}>
              Sua consulta foi agendada com sucesso.<br />Aguarde o contato da clínica para confirmar.
            </p>

            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '18px 20px', textAlign: 'left', marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Detalhes</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: '#334155' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><User size={13} color="#2563eb" /> {selection.professional?.title} {selection.professional?.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Calendar size={13} color="#2563eb" />
                  {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })} às {fmtTime(selection.slot?.startTime)}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Clock size={13} color="#2563eb" /> {selection.service?.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Phone size={13} color="#2563eb" /> {selection.phone}</div>
              </div>
            </div>

            {clinic.phone && (
              <p style={{ fontSize: 13, color: '#64748b' }}>
                Dúvidas? Entre em contato: <strong>{clinic.phone}</strong>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
