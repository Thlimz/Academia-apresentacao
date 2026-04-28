import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Award,
  Scale,
  Trophy,
  DollarSign,
  Inbox,
  Home,
  RotateCcw,
  Bell,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import Logo from '../Logo';
import { useData } from '../../lib/hooks';
import { resetData } from '../../lib/storage';
import { seedIfEmpty } from '../../lib/seed';
import { logout, useAuth } from '../../lib/auth';
import { useEffect, useState } from 'react';

const NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/leads', label: 'Leads', icon: Inbox },
  { to: '/admin/students', label: 'Alunos', icon: Users },
  { to: '/admin/attendance', label: 'Presença', icon: UserCheck },
  { to: '/admin/graduation', label: 'Graduação', icon: Award },
  { to: '/admin/weight', label: 'Peso', icon: Scale },
  { to: '/admin/competitions', label: 'Competições', icon: Trophy },
  { to: '/admin/financial', label: 'Financeiro', icon: DollarSign },
  { to: '/admin/users', label: 'Usuários', icon: ShieldCheck },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = useData();
  const me = useAuth();
  const novosLeads = data.leads.filter((l) => l.status === 'Novo lead').length;
  const [flash, setFlash] = useState(0);

  useEffect(() => {
    setFlash((f) => f + 1);
  }, [novosLeads]);

  const titleMap: Record<string, string> = {
    '/admin/dashboard': 'Dashboard',
    '/admin/leads': 'Leads',
    '/admin/students': 'Alunos',
    '/admin/attendance': 'Controle de Presença',
    '/admin/graduation': 'Graduação',
    '/admin/weight': 'Categoria de Peso',
    '/admin/competitions': 'Competições',
    '/admin/financial': 'Financeiro',
    '/admin/users': 'Usuários',
  };
  const title = titleMap[location.pathname] ?? 'CRM';

  const handleReset = () => {
    if (confirm('Resetar todos os dados do CRM e recarregar a base de exemplo?')) {
      resetData();
      seedIfEmpty();
      window.location.reload();
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-akxe-black text-white">
      <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-akxe-coal md:flex md:flex-col">
        <div className="border-b border-white/10 p-5">
          <Link to="/admin/dashboard">
            <Logo />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-akxe-blood text-white shadow shadow-akxe-blood/30'
                      : 'text-white/70 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} />
                  {item.label}
                </span>
                {item.to === '/admin/leads' && novosLeads > 0 && (
                  <span className="rounded-full bg-akxe-silver px-2 py-0.5 text-[10px] font-bold text-akxe-black">
                    {novosLeads}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          {/* Card do usuário logado */}
          {me && (
            <div className="mb-2 flex items-center gap-3 rounded-lg border border-white/10 bg-akxe-steel/60 p-3">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-akxe-blood text-sm font-bold text-white">
                {me.nome
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-white">
                  {me.nome}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-akxe-blood">
                  {me.role}
                </div>
              </div>
            </div>
          )}

          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white"
          >
            <Home size={16} /> Ver site
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/60 hover:bg-akxe-blood/15 hover:text-akxe-ember"
          >
            <LogOut size={16} /> Sair
          </button>
          <button
            onClick={handleReset}
            className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs text-white/40 hover:bg-white/5 hover:text-white"
          >
            <RotateCcw size={14} /> Resetar dados
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-akxe-coal/90 px-6 py-4 backdrop-blur">
          <div>
            <h1 className="font-display text-2xl text-white">{title}</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Bell key={flash} size={20} className="text-white/70" />
              {novosLeads > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-akxe-blood px-1 text-[10px] font-bold">
                  {novosLeads}
                </span>
              )}
            </div>
            {me && (
              <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-akxe-steel px-3 py-1.5 text-xs text-white/70 md:flex">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {me.nome}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
