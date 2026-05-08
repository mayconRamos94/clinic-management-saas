import { useState, useEffect } from 'react';
import { Search, Plus, Phone, Mail } from 'lucide-react';
import api from '../services/api';
import { Card, Button, Input } from '../components/ui';
import toast from 'react-hot-toast';

// ── PATIENTS ──────────────────────────────────────
export function Patients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', cpf: '', birthDate: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const load = async (s = '') => {
    const { data } = await api.get(`/patients${s ? `?search=${s}` : ''}`);
    setPatients(data);
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { const t = setTimeout(() => load(search), 300); return () => clearTimeout(t); }, [search]);

  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/patients', form);
      toast.success('Paciente cadastrado!');
      setShowForm(false);
      setForm({ name: '', phone: '', email: '', cpf: '', birthDate: '', notes: '' });
      load(search);
    } catch (err) { toast.error(err.response?.data?.error || 'Erro ao salvar');
    } finally { setSaving(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Pacientes</h1>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>{patients.length} cadastrados</p>
        </div>
        <Button variant="primary" onClick={() => setShowForm(v => !v)}>
          <Plus size={14} /> {showForm ? 'Cancelar' : 'Novo paciente'}
        </Button>
      </div>

      {showForm && (
        <Card style={{ marginBottom: 16, borderTop: '3px solid var(--accent)' }}>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Input label="Nome" value={form.name} onChange={set('name')} required placeholder="Nome completo" />
              <Input label="Telefone" value={form.phone} onChange={set('phone')} required placeholder="(11) 99999-9999" />
              <Input label="Email" type="email" value={form.email} onChange={set('email')} placeholder="email@exemplo.com" />
              <Input label="CPF" value={form.cpf} onChange={set('cpf')} placeholder="000.000.000-00" />
              <Input label="Data de nascimento" type="date" value={form.birthDate} onChange={set('birthDate')} />
            </div>
            <Input label="Observações" as="textarea" rows={2} value={form.notes} onChange={set('notes')} placeholder="Alergias, histórico relevante..." />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" type="submit" loading={saving}>Salvar paciente</Button>
            </div>
          </form>
        </Card>
      )}

      <Card style={{ marginBottom: 14 }} padding="10px 14px">
        <div style={{ position: 'relative' }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome ou telefone..."
            style={{ width: '100%', padding: '7px 10px 7px 30px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'inherit', fontSize: 13, outline: 'none', background: 'var(--bg)' }} />
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
        {patients.map(p => (
          <Card key={p.id} padding="16px">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'var(--accent)', flexShrink: 0 }}>
                {p.name.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                {p.birthDate && <div style={{ fontSize: 11, color: 'var(--muted)' }}>{new Date(p.birthDate + 'T12:00').getFullYear()}</div>}
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={11} /> {p.phone}</div>
              {p.email && <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={11} /> {p.email}</div>}
              {p.notes && <div style={{ marginTop: 4, padding: '5px 8px', background: 'var(--warning-bg)', borderRadius: 4, fontSize: 11, color: 'var(--warning)' }}>{p.notes}</div>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ── PROFESSIONALS ─────────────────────────────────
export function Professionals() {
  const [profs, setProfs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', title: '', specialty: '', bio: '', registerNumber: '', calendarColor: '#2563eb' });
  const [saving, setSaving] = useState(false);

  const load = async () => { const { data } = await api.get('/professionals'); setProfs(data); };
  useEffect(() => { load(); }, []);
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/professionals', form);
      toast.success('Profissional cadastrado!');
      setShowForm(false);
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Erro'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div><h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Profissionais</h1></div>
        <Button variant="primary" onClick={() => setShowForm(v => !v)}>
          <Plus size={14} /> {showForm ? 'Cancelar' : 'Novo profissional'}
        </Button>
      </div>

      {showForm && (
        <Card style={{ marginBottom: 16, borderTop: '3px solid var(--accent)' }}>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Input label="Nome" value={form.name} onChange={set('name')} required />
              <Input label="Título" value={form.title} onChange={set('title')} placeholder="Dr., Dra., Prof." />
              <Input label="Especialidade" value={form.specialty} onChange={set('specialty')} />
              <Input label="Registro (CRM, CRP...)" value={form.registerNumber} onChange={set('registerNumber')} />
            </div>
            <Input label="Biografia" as="textarea" rows={2} value={form.bio} onChange={set('bio')} placeholder="Breve descrição para os pacientes" />
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--muted)', marginBottom: 4 }}>Cor na agenda</label>
              <input type="color" value={form.calendarColor} onChange={set('calendarColor')} style={{ height: 36, width: 60, border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', padding: 2 }} />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" type="submit" loading={saving}>Salvar</Button>
            </div>
          </form>
        </Card>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {profs.map(p => (
          <Card key={p.id} padding="18px 20px">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: (p.calendarColor || '#2563eb') + '22', border: `2px solid ${p.calendarColor || '#2563eb'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: p.calendarColor || '#2563eb', flexShrink: 0 }}>
                {p.name.charAt(0)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{p.title} {p.name}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>{p.specialty} {p.registerNumber && `· ${p.registerNumber}`}</div>
                {p.bio && <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>{p.bio}</div>}
                {p.availabilities?.length > 0 && (
                  <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {['DOM','SEG','TER','QUA','QUI','SEX','SAB'].map((d, i) => {
                      const days = { SUNDAY:0,MONDAY:1,TUESDAY:2,WEDNESDAY:3,THURSDAY:4,FRIDAY:5,SATURDAY:6 };
                      const has = p.availabilities.some(a => days[a.dayOfWeek] === i);
                      return (
                        <span key={d} style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4, background: has ? (p.calendarColor || '#2563eb') + '18' : 'var(--bg)', color: has ? (p.calendarColor || '#2563eb') : 'var(--muted-light)', border: `1px solid ${has ? (p.calendarColor || '#2563eb') + '40' : 'var(--border)'}` }}>
                          {d}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ── SERVICES ─────────────────────────────────────
export function Services() {
  const [services, setServices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', durationMinutes: 60, price: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => { const { data } = await api.get('/services'); setServices(data); };
  useEffect(() => { load(); }, []);
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/services', { ...form, durationMinutes: parseInt(form.durationMinutes), price: form.price ? parseFloat(form.price) : null });
      toast.success('Serviço cadastrado!');
      setShowForm(false);
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Erro'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div><h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Serviços</h1></div>
        <Button variant="primary" onClick={() => setShowForm(v => !v)}>
          <Plus size={14} /> {showForm ? 'Cancelar' : 'Novo serviço'}
        </Button>
      </div>

      {showForm && (
        <Card style={{ marginBottom: 16, borderTop: '3px solid var(--accent)' }}>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Input label="Nome" value={form.name} onChange={set('name')} required placeholder="Ex: Consulta inicial" />
              <Input label="Duração (minutos)" type="number" value={form.durationMinutes} onChange={set('durationMinutes')} required />
              <Input label="Preço (R$)" type="number" value={form.price} onChange={set('price')} placeholder="0,00" />
            </div>
            <Input label="Descrição" as="textarea" rows={2} value={form.description} onChange={set('description')} placeholder="Descrição para os pacientes" />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" type="submit" loading={saving}>Salvar</Button>
            </div>
          </form>
        </Card>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {services.map(s => (
          <Card key={s.id} padding="16px 20px">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}>{s.name}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {s.durationMinutes} minutos
                  {s.price && ` · R$ ${Number(s.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                </div>
                {s.description && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{s.description}</div>}
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 100, background: 'var(--success-bg)', color: 'var(--success)', border: '1px solid var(--success-border)' }}>Ativo</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
