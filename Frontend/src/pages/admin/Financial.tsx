import { useMemo, useState } from "react";
import {
  Plus,
  CheckCircle2,
  AlertTriangle,
  X,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useData } from "../../lib/hooks";
import { updateData, uid } from "../../lib/storage";
import type {
  Financeiro,
  StatusPagamento,
  TipoFinanceiro,
} from "../../lib/types";
import { brl, dateBR } from "../../lib/format";

const TIPOS: TipoFinanceiro[] = ["Mensalidade", "Competição", "Loja", "Outro"];
const STATUS: StatusPagamento[] = ["Pago", "Pendente", "Atrasado"];

export default function Financial() {
  const data = useData();
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState<StatusPagamento | "Todos">("Todos");

  const lista = useMemo(() => {
    const list =
      filter === "Todos"
        ? data.financeiro
        : data.financeiro.filter((f) => f.status === filter);
    return [...list].sort((a, b) => b.vencimento.localeCompare(a.vencimento));
  }, [data.financeiro, filter]);

  const receitaPrevista = data.alunos
    .filter((a) => a.status === "Ativo")
    .reduce((s, a) => s + a.mensalidadeValor, 0);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const presencasSemana = data.presencas.filter(
    (p) => new Date(p.data + "T12:00:00") >= sevenDaysAgo,
  );
  const presentes = presencasSemana.filter((p) => p.presente).length;
  const totalPresencas = presencasSemana.length;
  const taxaPresenca =
    totalPresencas === 0 ? 0 : Math.round((presentes / totalPresencas) * 100);

  const totalPago = data.financeiro
    .filter((f) => f.status === "Pago")
    .reduce((s, f) => s + f.valor, 0);
  const totalPendente = data.financeiro
    .filter((f) => f.status === "Pendente")
    .reduce((s, f) => s + f.valor, 0);
  const totalAtrasado = data.financeiro
    .filter((f) => f.status === "Atrasado")
    .reduce((s, f) => s + f.valor, 0);

  const setStatus = (id: string, status: StatusPagamento) => {
    updateData((d) => {
      const f = d.financeiro.find((x) => x.id === id);
      if (!f) return;
      f.status = status;
      if (status === "Pago" && !f.pagamento) {
        f.pagamento = new Date().toISOString().slice(0, 10);
      } else if (status !== "Pago") {
        f.pagamento = undefined;
      }
    });
  };

  const remove = (id: string) => {
    if (!confirm("Excluir lançamento?")) return;
    updateData((d) => {
      d.financeiro = d.financeiro.filter((f) => f.id !== id);
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-transparent">
          <div className="text-xs uppercase tracking-widest text-white/50">
            Recebido
          </div>
          <div className="font-display text-3xl text-emerald-400">
            {brl(totalPago)}
          </div>
        </div>
        <div className="card border-akxe-silver/30 bg-gradient-to-br from-akxe-silver/10 to-transparent">
          <div className="text-xs uppercase tracking-widest text-white/50">
            Pendente
          </div>
          <div className="font-display text-3xl text-akxe-silver">
            {brl(totalPendente)}
          </div>
        </div>
        <div className="card border-akxe-blood/40 bg-gradient-to-br from-akxe-blood/10 to-transparent">
          <div className="text-xs uppercase tracking-widest text-white/50">
            <AlertTriangle size={12} className="inline" /> Atrasado
          </div>
          <div className="font-display text-3xl text-akxe-ember">
            {brl(totalAtrasado)}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-2xl text-white">Receita prevista</h3>
          <TrendingUp className="text-emerald-400" size={20} />
        </div>
        <div className="font-display text-4xl text-akxe-silver">
          {brl(receitaPrevista)}
        </div>
        <p className="mt-1 text-xs text-white/50">
          Mensalidades dos alunos ativos
        </p>
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-white/60">Presença da semana</span>
            <span className="font-semibold text-white">{taxaPresenca}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-akxe-steel">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-akxe-silver"
              style={{ width: `${taxaPresenca}%` }}
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-white/50">
            <CheckCircle2 size={14} className="text-emerald-400" />
            {presentes} presenças em {totalPresencas} aulas registradas
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <select
          className="select max-w-xs"
          value={filter}
          onChange={(e) =>
            setFilter(e.target.value as StatusPagamento | "Todos")
          }
        >
          <option value="Todos">Todos os status</option>
          {STATUS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button onClick={() => setCreating(true)} className="btn-primary">
          <Plus size={16} /> Lançamento
        </button>
      </div>

      {creating && <CreateForm onClose={() => setCreating(false)} />}

      <div className="overflow-hidden rounded-xl border border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-akxe-steel text-xs uppercase tracking-wider text-white/60">
            <tr>
              <th className="px-4 py-3 text-left">Descrição</th>
              <th className="px-4 py-3 text-left">Tipo</th>
              <th className="px-4 py-3 text-left">Vencimento</th>
              <th className="px-4 py-3 text-left">Valor</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lista.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-white/50"
                >
                  Nada para exibir.
                </td>
              </tr>
            )}
            {lista.map((f) => (
              <tr
                key={f.id}
                className="border-t border-white/5 hover:bg-akxe-steel/30"
              >
                <td className="px-4 py-3">
                  <div className="font-semibold text-white">
                    {f.alunoNome ?? f.descricao}
                  </div>
                  {f.alunoNome && (
                    <div className="text-xs text-white/50">{f.descricao}</div>
                  )}
                </td>
                <td className="px-4 py-3 text-white/70">{f.tipo}</td>
                <td className="px-4 py-3 text-white/70">
                  {dateBR(f.vencimento)}
                  {f.pagamento && (
                    <div className="text-xs text-emerald-400">
                      Pago em {dateBR(f.pagamento)}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 font-bold text-white">
                  {brl(f.valor)}
                </td>
                <td className="px-4 py-3">
                  <select
                    className={`select text-xs ${
                      f.status === "Pago"
                        ? "border-emerald-500/40"
                        : f.status === "Atrasado"
                          ? "border-akxe-blood/50"
                          : "border-akxe-silver/40"
                    }`}
                    value={f.status}
                    onChange={(e) =>
                      setStatus(f.id, e.target.value as StatusPagamento)
                    }
                  >
                    {STATUS.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    {f.status !== "Pago" && (
                      <button
                        onClick={() => setStatus(f.id, "Pago")}
                        title="Marcar como pago"
                        className="rounded p-2 text-emerald-400 hover:bg-emerald-500/10"
                      >
                        <CheckCircle2 size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => remove(f.id)}
                      className="rounded p-2 text-white/50 hover:text-akxe-ember"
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
    </div>
  );
}

function CreateForm({ onClose }: { onClose: () => void }) {
  const data = useData();
  const [form, setForm] = useState<Omit<Financeiro, "id">>({
    tipo: "Mensalidade",
    descricao: "",
    valor: 220,
    vencimento: new Date().toISOString().slice(0, 10),
    status: "Pendente",
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    updateData((d) => {
      const aluno = d.alunos.find((a) => a.id === form.alunoId);
      d.financeiro.unshift({
        ...form,
        id: uid("fin"),
        alunoNome: aluno?.nomeCompleto,
      });
    });
    onClose();
  };

  return (
    <form
      onSubmit={submit}
      className="card relative grid gap-4 p-5 md:grid-cols-3"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 rounded p-1 text-white/40 hover:text-white"
      >
        <X size={16} />
      </button>
      <div>
        <label className="label">Tipo</label>
        <select
          className="select"
          value={form.tipo}
          onChange={(e) =>
            setForm({ ...form, tipo: e.target.value as TipoFinanceiro })
          }
        >
          {TIPOS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="md:col-span-2">
        <label className="label">Descrição</label>
        <input
          required
          className="input"
          value={form.descricao}
          onChange={(e) => setForm({ ...form, descricao: e.target.value })}
        />
      </div>
      <div>
        <label className="label">Aluno (opcional)</label>
        <select
          className="select"
          value={form.alunoId ?? ""}
          onChange={(e) =>
            setForm({ ...form, alunoId: e.target.value || undefined })
          }
        >
          <option value="">—</option>
          {data.alunos.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nomeCompleto}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Valor</label>
        <input
          type="number"
          step="0.01"
          required
          className="input"
          value={form.valor}
          onChange={(e) =>
            setForm({ ...form, valor: parseFloat(e.target.value || "0") })
          }
        />
      </div>
      <div>
        <label className="label">Vencimento</label>
        <input
          type="date"
          required
          className="input"
          value={form.vencimento}
          onChange={(e) => setForm({ ...form, vencimento: e.target.value })}
        />
      </div>
      <div>
        <label className="label">Status</label>
        <select
          className="select"
          value={form.status}
          onChange={(e) =>
            setForm({ ...form, status: e.target.value as StatusPagamento })
          }
        >
          {STATUS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="flex items-end md:col-span-2">
        <button type="submit" className="btn-primary w-full">
          Salvar lançamento
        </button>
      </div>
    </form>
  );
}
