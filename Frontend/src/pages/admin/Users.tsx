import { useState } from "react";
import { Plus, Trash2, Pencil, X, Shield, ShieldCheck } from "lucide-react";
import { useData } from "../../lib/hooks";
import { updateData, uid } from "../../lib/storage";
import {
  LOGIN_HINT,
  LOGIN_PATTERN,
  isValidLogin,
  useAuth,
} from "../../lib/auth";
import type { Usuario, UserRole } from "../../lib/types";
import { dateBR } from "../../lib/format";

const ROLES: UserRole[] = ["admin", "professor"];

export default function Users() {
  const data = useData();
  const me = useAuth();
  const [editing, setEditing] = useState<Usuario | null>(null);
  const [creating, setCreating] = useState(false);

  if (me?.role !== "admin") {
    return (
      <div className="card flex flex-col items-center gap-4 py-20 text-center">
        <ShieldCheck size={44} className="text-white/20" />
        <p className="text-white/50">Acesso restrito a administradores.</p>
      </div>
    );
  }

  const adminsAtivos = data.usuarios.filter(
    (u) => u.role === "admin" && u.ativo,
  ).length;

  const toggleAtivo = (u: Usuario) => {
    if (u.id === me?.id) {
      alert("Você não pode desativar a si mesmo.");
      return;
    }
    if (u.ativo && u.role === "admin" && adminsAtivos === 1) {
      alert("Não é possível desativar o último administrador ativo.");
      return;
    }
    updateData((d) => {
      const found = d.usuarios.find((x) => x.id === u.id);
      if (found) found.ativo = !found.ativo;
    });
  };

  const remove = (u: Usuario) => {
    if (u.id === me?.id) {
      alert("Você não pode excluir a si mesmo.");
      return;
    }
    if (u.role === "admin" && adminsAtivos === 1 && u.ativo) {
      alert("Não é possível excluir o último administrador ativo.");
      return;
    }
    if (!confirm(`Excluir o usuário "${u.nome}"?`)) return;
    updateData((d) => {
      d.usuarios = d.usuarios.filter((x) => x.id !== u.id);
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card border-akxe-silver/30 bg-gradient-to-br from-akxe-silver/10 to-transparent">
          <div className="text-xs uppercase tracking-widest text-white/50">
            Total de usuários
          </div>
          <div className="font-display text-4xl text-white">
            {data.usuarios.length}
          </div>
        </div>
        <div className="card border-akxe-blood/40 bg-gradient-to-br from-akxe-blood/10 to-transparent">
          <div className="text-xs uppercase tracking-widest text-white/50">
            Administradores ativos
          </div>
          <div className="font-display text-4xl text-akxe-ember">
            {adminsAtivos}
          </div>
        </div>
        <div className="card">
          <div className="text-xs uppercase tracking-widest text-white/50">
            Inativos
          </div>
          <div className="font-display text-4xl text-white/40">
            {data.usuarios.filter((u) => !u.ativo).length}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end">
        <button onClick={() => setCreating(true)} className="btn-primary">
          <Plus size={16} /> Novo usuário
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-akxe-steel text-xs uppercase tracking-wider text-white/60">
            <tr>
              <th className="px-4 py-3 text-left">Usuário</th>
              <th className="px-4 py-3 text-left">Login</th>
              <th className="px-4 py-3 text-left">Função</th>
              <th className="px-4 py-3 text-left">Cadastro</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {data.usuarios.map((u) => (
              <tr
                key={u.id}
                className="border-t border-white/5 transition hover:bg-akxe-steel/40"
              >
                <td className="px-4 py-3">
                  <div className="font-semibold text-white">
                    {u.nome}
                    {u.id === me?.id && (
                      <span className="ml-2 text-xs font-normal text-akxe-blood">
                        (você)
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-white/70">
                  {u.login}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`badge ${
                      u.role === "admin"
                        ? "bg-akxe-blood/20 text-akxe-ember"
                        : "bg-white/10 text-white/70"
                    }`}
                  >
                    {u.role === "admin" ? (
                      <>
                        <ShieldCheck size={12} /> Admin
                      </>
                    ) : (
                      <>
                        <Shield size={12} /> Professor
                      </>
                    )}
                  </span>
                </td>
                <td className="px-4 py-3 text-white/60">
                  {dateBR(u.dataCadastro)}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleAtivo(u)}
                    className={`badge cursor-pointer ${
                      u.ativo
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-white/10 text-white/40"
                    }`}
                  >
                    {u.ativo ? "Ativo" : "Inativo"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => setEditing(u)}
                      className="rounded p-2 text-white/60 hover:bg-white/10"
                      title="Editar"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => remove(u)}
                      className="rounded p-2 text-white/60 hover:bg-akxe-blood/20 hover:text-akxe-ember"
                      title="Remover"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(editing || creating) && (
        <UserModal
          usuario={editing}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
        />
      )}
    </div>
  );
}

function UserModal({
  usuario,
  onClose,
}: {
  usuario: Usuario | null;
  onClose: () => void;
}) {
  const data = useData();
  const isEdit = !!usuario;

  const [form, setForm] = useState<{
    nome: string;
    login: string;
    senha: string;
    role: UserRole;
    ativo: boolean;
  }>({
    nome: usuario?.nome ?? "",
    login: usuario?.login ?? "",
    senha: "",
    role: usuario?.role ?? "admin",
    ativo: usuario?.ativo ?? true,
  });
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validação do formato do login
    if (!isValidLogin(form.login)) {
      setError(LOGIN_HINT);
      return;
    }

    // Validação do login: único entre os ativos
    const loginExists = data.usuarios.some(
      (u) =>
        u.login.trim().toLowerCase() === form.login.trim().toLowerCase() &&
        u.id !== usuario?.id,
    );
    if (loginExists) {
      setError("Já existe um usuário com esse login.");
      return;
    }

    if (!isEdit && form.senha.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (isEdit && form.senha && form.senha.length < 6) {
      setError("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    updateData((d) => {
      if (isEdit && usuario) {
        const idx = d.usuarios.findIndex((u) => u.id === usuario.id);
        if (idx >= 0) {
          d.usuarios[idx] = {
            ...d.usuarios[idx],
            nome: form.nome,
            login: form.login,
            role: form.role,
            ativo: form.ativo,
            senha: form.senha || d.usuarios[idx].senha,
          };
        }
      } else {
        d.usuarios.push({
          id: uid("usr"),
          nome: form.nome,
          login: form.login,
          senha: form.senha,
          role: form.role,
          dataCadastro: new Date().toISOString(),
          ativo: form.ativo,
        });
      }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur">
      <form
        onSubmit={submit}
        className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-akxe-coal p-6"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md p-2 text-white/60 hover:bg-white/10"
        >
          <X size={18} />
        </button>
        <h3 className="mb-6 font-display text-3xl text-white">
          {isEdit ? "Editar usuário" : "Novo usuário"}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="label">Nome completo</label>
            <input
              required
              className="input"
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
              placeholder="Como aparecerá no painel"
            />
          </div>

          <div>
            <label className="label">Login</label>
            <input
              required
              pattern={LOGIN_PATTERN}
              title={LOGIN_HINT}
              className="input font-mono"
              value={form.login}
              onChange={(e) =>
                setForm({
                  ...form,
                  login: e.target.value.replace(/[^A-Za-z0-9]/g, ""),
                })
              }
              placeholder="Ex: instrutor123"
            />
            <p className="mt-1 text-[11px] text-white/40">{LOGIN_HINT}</p>
          </div>

          <div>
            <label className="label">
              Senha{" "}
              {isEdit && (
                <span className="text-white/40">
                  (deixe em branco para manter)
                </span>
              )}
            </label>
            <input
              type="password"
              required={!isEdit}
              className="input"
              value={form.senha}
              onChange={(e) => setForm({ ...form, senha: e.target.value })}
              placeholder={isEdit ? "••••••••" : "Mínimo 6 caracteres"}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Função</label>
              <select
                className="select"
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as UserRole })
                }
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r === "admin" ? "Administrador" : "Professor"}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select
                className="select"
                value={form.ativo ? "ativo" : "inativo"}
                onChange={(e) =>
                  setForm({ ...form, ativo: e.target.value === "ativo" })
                }
              >
                <option value="ativo">Ativo</option>
                <option value="inativo">Inativo</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-md border border-akxe-blood/30 bg-akxe-blood/10 px-3 py-2 text-sm text-akxe-ember">
              {error}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancelar
          </button>
          <button type="submit" className="btn-primary">
            {isEdit ? "Salvar alterações" : "Cadastrar usuário"}
          </button>
        </div>
      </form>
    </div>
  );
}
