import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowRight, Lock, User as UserIcon, AlertCircle } from "lucide-react";
import { LOGIN_HINT, LOGIN_PATTERN } from "../lib/auth";
import { LogoImage } from "../components/Logo";
import { useAuthStore } from "../store/authStore";
import type { Usuario } from "../lib/types";
import { API_BASE } from "../lib/api";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ login: "", senha: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const logout = useAuthStore((s) => s.logout);

  const from =
    (location.state as { from?: string } | null)?.from ?? "/admin/dashboard";

  // Sempre destrói a sessão ao carregar a página de login
  useEffect(() => {
    logout();
  }, [logout]);

  const handle = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1. Autentica no backend e obtém JWT
      const body = new URLSearchParams({
        username: form.login,
        password: form.senha,
      });
      const tokenRes = await fetch(`${API_BASE}/api/auth/token`, {
        method: "POST",
        body,
      });

      if (!tokenRes.ok) {
        setError("Login ou senha incorretos. Tente novamente.");
        setLoading(false);
        return;
      }

      const { access_token } = await tokenRes.json();

      // 2. Busca dados do usuário autenticado
      const meRes = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${access_token}` },
      });

      if (meRes.ok) {
        const backendUser = await meRes.json();
        
        // Mapeia o usuário do backend para a interface local
        const usuario: Usuario = {
          id: backendUser.id,
          login: backendUser.username,
          senha: "", // Nunca exposta
          nome: backendUser.username,
          role: "admin",
          dataCadastro: new Date().toISOString(),
          ativo: true,
        };
        
        useAuthStore.getState().login(access_token, usuario);
      }

      setLoading(false);
      navigate(from, { replace: true });
    } catch {
      setError("Não foi possível conectar ao servidor. Verifique se o backend está rodando.");
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-akxe-black px-4 py-12">
      {/* Fundo escuro com gradiente */}
      <div className="absolute inset-0 bg-gradient-to-br from-akxe-black via-akxe-coal to-akxe-steel" />
      <div className="absolute inset-0 bg-mat-pattern" />

      {/* Halo branco sutil atrás do card */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.04] blur-3xl" />

      <div className="relative z-10 w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center">
          <LogoImage className="h-24 w-24 rounded-full drop-shadow-[0_15px_40px_rgba(255,255,255,0.15)]" />
          <h1 className="mt-4 font-display text-3xl tracking-[0.18em] leading-none">
            <span className="text-white">Sua Academia</span>
            <span className="text-akxe-blood">BJJ</span>
          </h1>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.32em] text-akxe-blood">
            Painel do Mestre
          </p>
        </div>

        {/* Card de login */}
        <div className="card border-akxe-blood/20 p-8 shadow-2xl">
          <div className="mb-6">
            <span className="section-eyebrow">Acesso Restrito</span>
            <h2 className="mt-2 font-display text-3xl text-white">
              Entrar no CRM
            </h2>
            <p className="mt-1 text-sm text-white/60">
              Identifique-se para acessar o painel.
            </p>
          </div>

          <form onSubmit={handle} className="space-y-4">
            <div>
              <label className="label" htmlFor="login">
                Login
              </label>
              <div className="relative">
                <UserIcon
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                />
                <input
                  id="login"
                  required
                  autoFocus
                  pattern={LOGIN_PATTERN}
                  title={LOGIN_HINT}
                  autoComplete="username"
                  className="input pl-10"
                  placeholder="Seu usuário"
                  value={form.login}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      login: e.target.value.replace(/[^A-Za-z0-9]/g, ""),
                    })
                  }
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="senha">
                Senha
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                />
                <input
                  id="senha"
                  required
                  type="password"
                  className="input pl-10"
                  placeholder="••••••••"
                  value={form.senha}
                  onChange={(e) => setForm({ ...form, senha: e.target.value })}
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-md border border-akxe-blood/30 bg-akxe-blood/10 px-3 py-2 text-sm text-akxe-ember">
                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:opacity-50"
            >
              {loading ? "Entrando..." : "Entrar"} <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <Link
              to="/"
              className="text-xs uppercase tracking-widest text-white/50 hover:text-white"
            >
              ← Voltar para o site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
