import { useState, useEffect } from 'react';
import api from '../services/api';
import { Card, Button, Input } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Settings() {
  const { clinic } = useAuth();
  const [form, setForm] = useState({ name: '', specialty: '', phone: '', address: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/clinic').then(r => setForm({
      name: r.data.name || '', specialty: r.data.specialty || '',
      phone: r.data.phone || '', address: r.data.address || '',
    })).catch(() => {});
  }, []);

  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/clinic', form);
      toast.success('Dados atualizados!');
    } catch { toast.error('Erro ao salvar'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Configurações</h1>
        <p style={{ fontSize: 13, color: 'var(--muted)' }}>Informações da clínica</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Dados da clínica</div>
          <form onSubmit={handleSave}>
            <Input label="Nome da clínica" value={form.name} onChange={set('name')} />
            <Input label="Especialidade" value={form.specialty} onChange={set('specialty')} placeholder="Ex: Psicologia" />
            <Input label="Telefone" value={form.phone} onChange={set('phone')} placeholder="(11) 99999-9999" />
            <Input label="Endereço" as="textarea" rows={2} value={form.address} onChange={set('address')} placeholder="Rua, número, bairro, cidade" />
            <Button variant="primary" type="submit" loading={saving}>Salvar alterações</Button>
          </form>
        </Card>

        <Card>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Link de agendamento público</div>
          <div style={{ padding: '12px 14px', background: 'var(--accent-bg)', border: '1px solid var(--accent-border)', borderRadius: 'var(--radius-sm)', marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 4 }}>URL dos seus pacientes</div>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--accent)', wordBreak: 'break-all' }}>
              {window.location.origin}/agendar/{clinic?.clinicSlug}
            </div>
          </div>
          <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 14 }}>
            Compartilhe este link nas suas redes sociais, WhatsApp ou site. O paciente pode agendar a qualquer hora sem precisar ligar.
          </p>
          <Button variant="ghost" size="sm" onClick={() => {
            navigator.clipboard.writeText(`${window.location.origin}/agendar/${clinic?.clinicSlug}`);
            toast.success('Link copiado!');
          }}>
            Copiar link
          </Button>
        </Card>
      </div>
    </div>
  );
}
