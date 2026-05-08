import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Calendar, Users, UserCheck, Stethoscope, Settings, LogOut, Activity } from 'lucide-react';

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/agenda', icon: Calendar, label: 'Agenda' },
  { to: '/pacientes', icon: Users, label: 'Pacientes' },
  { to: '/profissionais', icon: UserCheck, label: 'Profissionais' },
  { to: '/servicos', icon: Stethoscope, label: 'Serviços' },
  { to: '/configuracoes', icon: Settings, label: 'Configurações' },
];

export default function Sidebar() {
  const { clinic, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const linkStyle = (active) => ({
    display: 'flex', alignItems: 'center', gap: 9, padding: '9px 12px',
    borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 500,
    textDecoration: 'none', transition: 'all 0.15s',
    color: active ? 'var(--accent)' : 'var(--muted)',
    background: active ? 'var(--accent-bg)' : 'transparent',
    borderLeft: `2px solid ${active ? 'var(--accent)' : 'transparent'}`,
  });

  return (
    <aside style={{
      width: 220, flexShrink: 0, background: 'var(--white)',
      borderRight: '1px solid var(--border)', display: 'flex',
      flexDirection: 'column', height: '100vh', position: 'sticky', top: 0,
    }}>
      {/* Brand */}
      <div style={{ padding: '20px 18px 18px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: 'var(--accent-bg)', border: '1px solid var(--accent-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Activity size={16} color="var(--accent)" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.2 }}>{clinic?.clinicName}</div>
            <div style={{ fontSize: 11, color: 'var(--muted-light)' }}>/{clinic?.clinicSlug}</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} style={({ isActive }) => linkStyle(isActive)}>
            <Icon size={15} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Link público */}
      <div style={{ padding: '12px 14px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <a
          href={`/agendar/${clinic?.clinicSlug}`} target="_blank" rel="noreferrer"
          style={{
            display: 'flex', alignItems: 'center', gap: 8, fontSize: 12,
            color: 'var(--success)', fontWeight: 500, textDecoration: 'none',
            padding: '7px 10px', borderRadius: 'var(--radius-sm)',
            background: 'var(--success-bg)', border: '1px solid var(--success-border)',
          }}>
          🔗 Link de agendamento
        </a>
      </div>

      {/* User */}
      <div style={{ padding: '14px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 30, height: 30, borderRadius: '50%', background: 'var(--accent-bg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 700, color: 'var(--accent)', flexShrink: 0,
        }}>
          {clinic?.name?.charAt(0)}
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <div style={{ fontSize: 12, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{clinic?.name}</div>
          <div style={{ fontSize: 10, color: 'var(--muted-light)' }}>{clinic?.role}</div>
        </div>
        <button onClick={handleLogout}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 4, borderRadius: 4, display: 'flex', alignItems: 'center' }}
          title="Sair">
          <LogOut size={14} />
        </button>
      </div>
    </aside>
  );
}
