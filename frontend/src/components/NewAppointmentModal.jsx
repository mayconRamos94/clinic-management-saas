import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../services/api';
import { Button, Input } from './ui';
import toast from 'react-hot-toast';

export default function NewAppointmentModal({ defaultDate, onClose, onSaved }) {
  const [professionals, setProfessionals] = useState([]);
  const [patients, setPatients] = useState([]);
  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({
    professionalId: '', patientId: '', serviceId: '',
    appointmentDate: defaultDate || '', startTime: '', notes: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/professionals'),
      api.get('/patients'),
      api.get('/services'),
    ]).then(([p, pa, s]) => {
      setProfessionals(p.data);
      setPatients(pa.data);
      setServices(s.data);
    });
  }, []);

  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value, ...(f === 'serviceId' || f === 'professionalId' || f === 'appointmentDate' ? { startTime: '' } : {}) }));

  // Load slots when professional + date + service are selected
  useEffect(() => {
    const { professionalId, appointmentDate, serviceId } = form;
    if (!professionalId || !appointmentDate || !serviceId) { setSlots([]); return; }
    const duration = services.find(s => s.id === serviceId)?.durationMinutes || 60;
    api.get(`/professionals/${professionalId}/slots?date=${appointmentDate}&duration=${duration}`)
      .then(r => setSlots(r.data.filter(s => s.available)))
      .catch(() => setSlots([]));
  }, [form.professionalId, form.appointmentDate, form.serviceId, services]);

  const handleSave = async e => {
    e.preventDefault();
    if (!form.startTime) { toast.error('Selecione um horário'); return; }
    setLoading(true);
    try {
      await api.post('/appointments', form);
      toast.success('Agendamento criado!');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao agendar');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--white)', borderRadius: 14, width: '100%', maxWidth: 500, boxShadow: '0 20px 60px rgba(0,0,0,0.15)', maxHeight: '90vh', overflow: 'auto' }}>

        <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, fontSize: 15 }}>Novo agendamento</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 4, borderRadius: 4, display: 'flex' }}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSave} style={{ padding: '20px 22px' }}>
          <Input label="Profissional" as="select" value={form.professionalId} onChange={set('professionalId')} required
            options={[{ value: '', label: 'Selecione...' }, ...professionals.map(p => ({ value: p.id, label: `${p.title || ''} ${p.name}`.trim() }))]} />

          <Input label="Serviço" as="select" value={form.serviceId} onChange={set('serviceId')} required
            options={[{ value: '', label: 'Selecione...' }, ...services.map(s => ({ value: s.id, label: `${s.name} (${s.durationMinutes}min)` }))]} />

          <Input label="Paciente" as="select" value={form.patientId} onChange={set('patientId')} required
            options={[{ value: '', label: 'Selecione...' }, ...patients.map(p => ({ value: p.id, label: `${p.name} · ${p.phone}` }))]} />

          <Input label="Data" type="date" value={form.appointmentDate} onChange={set('appointmentDate')} required />

          {/* Slot picker */}
          {form.professionalId && form.appointmentDate && form.serviceId && (
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--muted)', marginBottom: 6 }}>
                Horário disponível <span style={{ color: 'var(--accent)' }}>*</span>
              </label>
              {slots.length === 0 ? (
                <div style={{ padding: '12px', background: 'var(--bg)', borderRadius: 'var(--radius-sm)', fontSize: 12, color: 'var(--muted)', textAlign: 'center' }}>
                  Nenhum horário disponível para esta data
                </div>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {slots.map(s => (
                    <button key={s.startTime} type="button"
                      onClick={() => setForm(p => ({ ...p, startTime: s.startTime }))}
                      style={{
                        padding: '6px 12px', borderRadius: 'var(--radius-sm)', fontSize: 12, fontWeight: 500,
                        cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                        background: form.startTime === s.startTime ? 'var(--accent)' : 'var(--bg)',
                        color: form.startTime === s.startTime ? '#fff' : 'var(--text-2)',
                        border: `1px solid ${form.startTime === s.startTime ? 'var(--accent)' : 'var(--border)'}`,
                      }}>
                      {s.startTime.slice(0, 5)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <Input label="Observações" as="textarea" rows={2} value={form.notes} onChange={set('notes')} placeholder="Observações sobre o atendimento" />

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
            <Button variant="ghost" size="sm" onClick={onClose}>Cancelar</Button>
            <Button variant="primary" size="sm" type="submit" loading={loading}>Salvar</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
