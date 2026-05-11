import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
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
  Bell,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  X,
  CheckCircle2,
} from "lucide-react";
import Logo from "../Logo";
import { useData } from "../../lib/hooks";
import { useAuth } from "../../lib/auth";
import { useAuthStore } from "../../store/authStore";
import { useEffect, useRef, useState } from "react";

const NAV = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/leads", label: "Aula Experimental", icon: Inbox },
  { to: "/admin/students", label: "Alunos", icon: Users },
  { to: "/admin/attendance", label: "Presença", icon: UserCheck },
  { to: "/admin/graduation", label: "Graduação", icon: Award },
  { to: "/admin/weight", label: "Peso", icon: Scale },
  { to: "/admin/competitions", label: "Competições", icon: Trophy },
  { to: "/admin/financial", label: "Financeiro", icon: DollarSign },
  { to: "/admin/loja", label: "Loja", icon: ShoppingBag },
  { to: "/admin/users", label: "Usuários", icon: ShieldCheck },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = useData();
  const me = useAuth();
  const logout = useAuthStore((s) => s.logout);
  const novosLeads = data.leads.filter((l) => l.status === "Novo lead").length;
  const [flash, setFlash] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFlash((f) => f + 1);
  }, [novosLeads]);

  // Fecha o dropdown ao clicar fora
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const titleMap: Record<string, string> = {
    "/admin/dashboard": "Dashboard",
    "/admin/leads": "Aula Experimental",
    "/admin/students": "Alunos",
    "/admin/attendance": "Controle de Presença",
    "/admin/graduation": "Graduação",
    "/admin/weight": "Categoria de Peso",
    "/admin/competitions": "Competições",
    "/admin/financial": "Financeiro",
    "/admin/loja": "Loja",
    "/admin/users": "Usuários",
  };
  const title = titleMap[location.pathname] ?? "CRM";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Monta lista de notificações a partir dos dados reais
  const notificacoes = [
    ...data.leads
      .filter((l) => l.status === "Novo lead")
      .map((l) => ({
        id: `lead-${l.id}`,
        tipo: "lead" as const,
        texto: `Novo lead: ${l.nome}`,
        sub: l.modalidade,
        href: "/admin/leads",
      })),
    ...data.financeiro
      .filter((f) => f.status === "Atrasado")
      .map((f) => ({
        id: `fin-${f.id}`,
        tipo: "financeiro" as const,
        texto: `Pagamento atrasado`,
        sub: f.alunoNome ?? f.descricao,
        href: "/admin/financial",
      })),
    ...data.alunos
      .filter((a) => {
        if (!a.proximaGraduacaoPrevista) return false;
        const diff =
          (new Date(a.proximaGraduacaoPrevista).getTime() - Date.now()) /
          (1000 * 60 * 60 * 24);
        return diff <= 30 && diff >= 0;
      })
      .map((a) => ({
        id: `grad-${a.id}`,
        tipo: "graduacao" as const,
        texto: `Graduação próxima`,
        sub: a.nomeCompleto,
        href: "/admin/graduation",
      })),
  ];

  const TIPO_COLOR: Record<"lead" | "financeiro" | "graduacao", string> = {
    lead: "bg-akxe-blood/20 text-akxe-ember",
    financeiro: "bg-amber-500/20 text-amber-300",
    graduacao: "bg-akxe-silver/20 text-akxe-silver",
  };

  return (
    <div className="flex min-h-screen bg-akxe-black text-white">
      {/* ── Sidebar ── */}
      <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-akxe-coal md:flex md:flex-col">
        <div className="border-b border-white/10 p-5">
          <Link to="/admin/dashboard">
            <Logo />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV.filter(
            (item) =>
              me?.role === "admin" ||
              (item.to !== "/admin/financial" && item.to !== "/admin/users"),
          ).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-akxe-blood text-white shadow shadow-akxe-blood/30"
                      : "text-white/70 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} />
                  {item.label}
                </span>
                {item.to === "/admin/leads" && novosLeads > 0 && (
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
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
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
        </div>
      </aside>

      {/* ── Conteúdo principal ── */}
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-akxe-coal/90 px-6 py-4 backdrop-blur">
          <h1 className="font-display text-2xl text-white">{title}</h1>

          <div className="flex items-center gap-4">
            {/* ── Sino de Notificações ── */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
                aria-label="Notificações"
              >
                <Bell key={flash} size={20} />
                {notificacoes.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-akxe-blood px-1 text-[10px] font-bold text-white">
                    {notificacoes.length}
                  </span>
                )}
              </button>

              {/* Dropdown */}
              {notifOpen && (
                <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-xl border border-white/10 bg-akxe-coal shadow-2xl shadow-black/60">
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                    <span className="text-sm font-semibold text-white">
                      Notificações
                    </span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="rounded-md p-1 text-white/40 transition hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {/* Lista */}
                  <div className="max-h-80 overflow-y-auto">
                    {notificacoes.length === 0 ? (
                      <div className="flex flex-col items-center gap-2 py-10 text-center text-white/40">
                        <CheckCircle2 size={28} className="text-emerald-400" />
                        <span className="text-sm">Tudo em dia!</span>
                        <span className="text-xs">
                          Nenhuma notificação pendente.
                        </span>
                      </div>
                    ) : (
                      notificacoes.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            setNotifOpen(false);
                            navigate(n.href);
                          }}
                          className="flex w-full items-start gap-3 border-b border-white/5 px-4 py-3 text-left transition hover:bg-white/5 last:border-0"
                        >
                          <span
                            className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${TIPO_COLOR[n.tipo]}`}
                          >
                            {n.tipo === "lead"
                              ? "Lead"
                              : n.tipo === "financeiro"
                                ? "Financeiro"
                                : "Graduação"}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold text-white">
                              {n.texto}
                            </div>
                            <div className="truncate text-xs text-white/50">
                              {n.sub}
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  {/* Rodapé */}
                  {notificacoes.length > 0 && (
                    <div className="border-t border-white/10 px-4 py-2 text-center">
                      <button
                        onClick={() => {
                          setNotifOpen(false);
                          navigate("/admin/leads");
                        }}
                        className="text-xs text-white/50 transition hover:text-white"
                      >
                        Ver todos os leads →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Badge do usuário */}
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
