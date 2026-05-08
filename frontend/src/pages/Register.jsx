import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Activity } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ clinicName: '', clinicSlug: '', specialty: '', adminName: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = f => e => {
    const val = e.target.value;
    setForm(p => ({
      ...p, [f]: val,
      ...(f === 'clinicName' ? { clinicSlug: val.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') } : {}),
    }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Clínica criada com sucesso!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao cadastrar');
    } finally { setLoading(false); }
  };

  const inp = (label, field, type = 'text', placeholder, hint) => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#64748b', marginBottom: 4 }}>{label}</label>
      <input type={type} value={form[field]} onChange={set(field)} placeholder={placeholder}
        style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 6, fontFamily: 'inherit', fontSize: 13, outline: 'none' }}
        onFocus={e => e.target.style.borderColor = '#2563eb'}
        onBlur={e => e.target.style.borderColor = '#e2e8f0'}
      />
      {hint && <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>{hint}</p>}
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f6f9', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 440 }}>

        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: '#eff6ff', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
            <Activity size={20} color="#2563eb" />
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Cadastrar clínica</h1>
          <p style={{ fontSize: 13, color: '#64748b' }}>Configure seu espaço em menos de 2 minutos</p>
        </div>

        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 28, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Dados da clínica</div>
            {inp('Nome da clínica', 'clinicName', 'text', 'Ex: Clínica Dra. Ana')}
            {inp('Endereço único (slug)', 'clinicSlug', 'text', 'ex: clinica-dra-ana',
              form.clinicSlug ? `Pacientes acessam: /agendar/${form.clinicSlug}` : 'Gerado automaticamente')}
            {inp('Especialidade', 'specialty', 'text', 'Ex: Psicologia, Dermatologia')}
            {inp('Telefone', 'phone', 'tel', '(11) 99999-9999')}

            <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '20px 0 12px' }}>Administrador</div>
            {inp('Seu nome', 'adminName', 'text', 'Nome completo')}
            {inp('Email', 'email', 'email', 'email@clinica.com')}
            {inp('Senha', 'password', 'password', 'Mínimo 6 caracteres')}

            <button type="submit" disabled={loading}
              style={{ width: '100%', padding: '10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, marginTop: 8 }}>
              {loading ? 'Criando...' : 'Criar clínica'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#64748b' }}>
          Já tem conta?{' '}<Link to="/login" style={{ color: '#2563eb', fontWeight: 500 }}>Entrar</Link>
        </p>
      </div>
    </div>
  );
}
