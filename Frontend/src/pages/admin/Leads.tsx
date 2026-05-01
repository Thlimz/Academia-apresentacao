import { useMemo, useState } from "react";
import { Plus, Search, Trash2, MessageCircle } from "lucide-react";
import { useData } from "../../lib/hooks";
import { updateData, uid } from "../../lib/storage";
import type { Lead, LeadOrigem, LeadStatus, Modalidade } from "../../lib/types";
import { dateBR } from "../../lib/format";

const STATUS: LeadStatus[] = [
  "Novo lead",
  "Contatado",
  "Aula marcada",
  "Compareceu",
  "Não compareceu",
  "Virou aluno",
  "Perdido",
];

const ORIGENS: LeadOrigem[] = [
  "Instagram",
  "Google",
  "Indicação",
  "Site",
  "WhatsApp",
];
const MODALIDADES: Modalidade[] = ["Jiu-Jitsu", "Muay Thai", "Infantil"];

export default function Leads() {
  const data = useData();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<LeadStatus | "Todos">("Todos");
  const [showForm, setShowForm] = useState(false);

  const filtered = useMemo(() => {
    return data.leads.filter((l) => {
      const matchQ =
        l.nome.toLowerCase().includes(q.toLowerCase()) ||
        l.whatsapp.toLowerCase().includes(q.toLowerCase());
      const matchS = filter === "Todos" || l.status === filter;
      return matchQ && matchS;
    });
  }, [data.leads, q, filter]);

  const setStatus = (id: string, status: LeadStatus) => {
    updateData((d) => {
      const lead = d.leads.find((l) => l.id === id);
      if (lead) lead.status = status;
    });
  };

  const remove = (id: string) => {
    if (!confirm("Remover este lead?")) return;
    updateData((d) => {
      d.leads = d.leads.filter((l) => l.id !== id);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative max-w-md flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
            />
            <input
              className="input pl-10"
              placeholder="Buscar por nome ou WhatsApp..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select
            className="select max-w-xs"
            value={filter}
            onChange={(e) => setFilter(e.target.value as LeadStatus | "Todos")}
          >
            <option value="Todos">Todos os status</option>
            {STATUS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className="btn-primary">
          <Plus size={16} /> Novo lead
        </button>
      </div>

      {showForm && <NewLeadForm onClose={() => setShowForm(false)} />}

      <div className="grid gap-3">
        {filtered.length === 0 && (
          <div className="card text-center text-sm text-white/50">
            Nenhum lead encontrado.
          </div>
        )}

        {filtered.map((lead) => (
          <div
            key={lead.id}
            className="card flex flex-wrap items-center justify-between gap-4 p-4"
          >
            <div className="flex-1 min-w-[240px]">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-white">{lead.nome}</h4>
                <span className="badge bg-white/10 text-white/60">
                  {lead.origem}
                </span>
              </div>
              <div className="mt-1 text-xs text-white/50">
                {lead.whatsapp} ·{" "}
                {Array.isArray(lead.modalidade)
                  ? lead.modalidade.join(", ")
                  : lead.modalidade}
                {lead.melhorHorario ? ` · ${lead.melhorHorario}` : ""} ·{" "}
                {dateBR(lead.dataCadastro)}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={lead.status}
                onChange={(e) =>
                  setStatus(lead.id, e.target.value as LeadStatus)
                }
                className="select text-xs"
              >
                {STATUS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <a
                href={`https://wa.me/${lead.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-md bg-emerald-600/80 p-2 text-white transition hover:bg-emerald-500"
                title="Abrir WhatsApp"
              >
                <MessageCircle size={16} />
              </a>
              <button
                onClick={() => remove(lead.id)}
                className="rounded-md bg-white/5 p-2 text-white/60 hover:bg-akxe-blood/20 hover:text-akxe-ember"
                title="Remover"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NewLeadForm({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<
    Omit<Lead, "id" | "dataCadastro" | "status">
  >({
    nome: "",
    whatsapp: "",
    modalidade: ["Jiu-Jitsu"] as Modalidade[],
    melhorHorario: "",
    origem: "WhatsApp",
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    updateData((d) => {
      d.leads.unshift({
        ...form,
        id: uid("lead"),
        dataCadastro: new Date().toISOString(),
        status: "Novo lead",
      });
    });
    onClose();
  };

  return (
    <form onSubmit={submit} className="card grid gap-4 p-5 md:grid-cols-3">
      <div>
        <label className="label">Nome</label>
        <input
          required
          className="input"
          value={form.nome}
          onChange={(e) => setForm({ ...form, nome: e.target.value })}
        />
      </div>
      <div>
        <label className="label">WhatsApp</label>
        <input
          required
          className="input"
          value={form.whatsapp}
          onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
        />
      </div>
      <div>
        <label className="label">Modalidade</label>
        <div className="flex flex-col gap-1 mt-1">
          {MODALIDADES.map((m) => (
            <label
              key={m}
              className="flex items-center gap-2 text-sm text-white/70 cursor-pointer"
            >
              <input
                type="checkbox"
                className="accent-akxe-blood"
                checked={form.modalidade.includes(m)}
                onChange={() =>
                  setForm({
                    ...form,
                    modalidade: form.modalidade.includes(m)
                      ? form.modalidade.filter((x) => x !== m)
                      : [...form.modalidade, m],
                  })
                }
              />
              {m}
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="label">Melhor horário</label>
        <input
          className="input"
          value={form.melhorHorario}
          onChange={(e) => setForm({ ...form, melhorHorario: e.target.value })}
        />
      </div>
      <div>
        <label className="label">Origem</label>
        <select
          className="select"
          value={form.origem}
          onChange={(e) =>
            setForm({ ...form, origem: e.target.value as LeadOrigem })
          }
        >
          {ORIGENS.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
      <div className="flex items-end gap-2">
        <button type="submit" className="btn-primary w-full">
          Salvar
        </button>
        <button type="button" onClick={onClose} className="btn-ghost w-full">
          Cancelar
        </button>
      </div>
    </form>
  );
}
