import { useMemo, useState } from "react";
import {
  Check,
  X,
  Save,
  Flame,
  AlertCircle,
  CalendarDays,
  ClipboardList,
} from "lucide-react";
import { useData } from "../../lib/hooks";
import { updateData, uid } from "../../lib/storage";
import type { Modalidade } from "../../lib/types";
import { dateBR } from "../../lib/format";
import AttendanceCalendar from "../../components/admin/AttendanceCalendar";

export default function Attendance() {
  const data = useData();
  const today = new Date().toISOString().slice(0, 10);
  const [tab, setTab] = useState<"chamada" | "calendario">("chamada");
  const [date, setDate] = useState(today);
  const [modalidade, setModalidade] = useState<Modalidade>("Jiu-Jitsu");
  const [draft, setDraft] = useState<Record<string, boolean>>({});

  /** true quando a data selecionada cai num Sáb (6) ou Dom (0) */
  const isWeekend = (() => {
    const dow = new Date(date + "T12:00:00").getDay();
    return dow === 0 || dow === 6;
  })();

  const alunos = useMemo(
    () =>
      data.alunos
        .filter(
          (a) =>
            a.status === "Ativo" && (a.modalidades ?? []).includes(modalidade),
        )
        .sort((a, b) => a.nomeCompleto.localeCompare(b.nomeCompleto)),
    [data.alunos, modalidade],
  );

  const existing = useMemo(() => {
    const map: Record<string, boolean> = {};
    data.presencas
      .filter((p) => p.data === date && p.modalidade === modalidade)
      .forEach((p) => (map[p.alunoId] = p.presente));
    return map;
  }, [data.presencas, date, modalidade]);

  const value = (id: string) =>
    draft[id] !== undefined ? draft[id] : existing[id];

  const save = () => {
    updateData((d) => {
      d.presencas = d.presencas.filter(
        (p) => !(p.data === date && p.modalidade === modalidade),
      );
      alunos.forEach((a) => {
        const v = value(a.id);
        if (v !== undefined) {
          d.presencas.push({
            id: uid("p"),
            alunoId: a.id,
            data: date,
            modalidade,
            presente: v,
          });
        }
      });
    });
    setDraft({});
  };

  // ranking presença últimos 30 dias
  const rankings = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);
    const counts: Record<string, { total: number; presentes: number }> = {};
    data.presencas.forEach((p) => {
      const d = new Date(p.data + "T12:00:00");
      if (d < cutoff) return;
      const dow = d.getDay();
      if (dow === 0 || dow === 6) return; // ignora fins de semana
      counts[p.alunoId] = counts[p.alunoId] ?? { total: 0, presentes: 0 };
      counts[p.alunoId].total++;
      if (p.presente) counts[p.alunoId].presentes++;
    });
    const list = Object.entries(counts).map(([alunoId, v]) => ({
      alunoId,
      ...v,
      taxa: v.total === 0 ? 0 : v.presentes / v.total,
    }));
    list.sort((a, b) => b.presentes - a.presentes);
    return list;
  }, [data.presencas]);

  const ausentes = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 14);
    const lastSeen: Record<string, string> = {};
    data.presencas
      .filter((p) => p.presente)
      .filter((p) => {
        const dow = new Date(p.data + "T12:00:00").getDay();
        return dow !== 0 && dow !== 6; // apenas dias úteis
      })
      .forEach((p) => {
        if (!lastSeen[p.alunoId] || p.data > lastSeen[p.alunoId]) {
          lastSeen[p.alunoId] = p.data;
        }
      });
    return data.alunos
      .filter((a) => a.status === "Ativo")
      .filter((a) => {
        const last = lastSeen[a.id];
        if (!last) return true;
        return new Date(last + "T12:00:00") < cutoff;
      });
  }, [data.alunos, data.presencas]);

  return (
    <div className="space-y-6">
      {/* ── Abas ─────────────────────────────────────────────────────────── */}
      <div className="flex gap-2 rounded-xl border border-white/10 bg-akxe-steel/30 p-1 w-fit">
        <button
          onClick={() => setTab("chamada")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === "chamada"
              ? "bg-akxe-blood text-white shadow shadow-akxe-blood/30"
              : "text-white/60 hover:text-white"
          }`}
        >
          <ClipboardList size={16} /> Chamada
        </button>
        <button
          onClick={() => setTab("calendario")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === "calendario"
              ? "bg-akxe-blood text-white shadow shadow-akxe-blood/30"
              : "text-white/60 hover:text-white"
          }`}
        >
          <CalendarDays size={16} /> Calendário de Presença
        </button>
      </div>

      {/* ── Aba Calendário ───────────────────────────────────────────────── */}
      {tab === "calendario" && <AttendanceCalendar />}

      {/* ── Aba Chamada ──────────────────────────────────────────────────── */}
      {tab === "chamada" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card lg:col-span-2">
            <div className="mb-4 flex flex-wrap items-end gap-3">
              <div>
                <label className="label">Data</label>
                <input
                  type="date"
                  className="input"
                  value={date}
                  max={today}
                  onChange={(e) => {
                    // bloqueia datas futuras mesmo se digitadas manualmente
                    if (e.target.value > today) return;
                    setDate(e.target.value);
                    setDraft({});
                  }}
                />
              </div>
              <div>
                <label className="label">Modalidade</label>
                <select
                  className="select"
                  value={modalidade}
                  onChange={(e) => {
                    setModalidade(e.target.value as Modalidade);
                    setDraft({});
                  }}
                >
                  <option>Jiu-Jitsu</option>
                  <option>Muay Thai</option>
                  <option>Infantil</option>
                </select>
              </div>
              <button
                onClick={save}
                disabled={isWeekend}
                className="btn-primary ml-auto disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Save size={16} /> Salvar chamada
              </button>
            </div>

            {/* Aviso de fim de semana */}
            {isWeekend && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
                <span className="mt-0.5">⚠️</span>
                <span>
                  <strong>Fim de semana.</strong> Dias de aula são apenas de{" "}
                  <strong>Segunda a Sexta</strong>. Selecione um dia útil para
                  registrar a chamada.
                </span>
              </div>
            )}

            <div className="overflow-hidden rounded-lg border border-white/5">
              <table className="w-full text-sm">
                <thead className="bg-akxe-steel text-xs uppercase tracking-wider text-white/60">
                  <tr>
                    <th className="px-4 py-2 text-left">Aluno</th>
                    <th className="px-4 py-2">Faixa</th>
                    <th className="px-4 py-2 text-center">Presença</th>
                  </tr>
                </thead>
                <tbody>
                  {alunos.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-8 text-center text-sm text-white/50"
                      >
                        Nenhum aluno ativo nesta modalidade.
                      </td>
                    </tr>
                  )}
                  {alunos.map((a) => {
                    const v = value(a.id);
                    return (
                      <tr key={a.id} className="border-t border-white/5">
                        <td className="px-4 py-2 font-semibold text-white">
                          {a.nomeCompleto}
                        </td>
                        <td className="px-4 py-2 text-white/60">
                          {a.faixa} {a.grau}º
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() =>
                                setDraft({ ...draft, [a.id]: true })
                              }
                              className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                                v === true
                                  ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/30"
                                  : "bg-white/5 text-white/50 hover:bg-emerald-500/20"
                              }`}
                            >
                              <Check size={14} className="inline" /> Presente
                            </button>
                            <button
                              onClick={() =>
                                setDraft({ ...draft, [a.id]: false })
                              }
                              className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                                v === false
                                  ? "bg-akxe-blood text-white shadow-md shadow-akxe-blood/30"
                                  : "bg-white/5 text-white/50 hover:bg-akxe-blood/20"
                              }`}
                            >
                              <X size={14} className="inline" /> Ausente
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card">
              <h3 className="mb-3 flex items-center gap-2 font-display text-2xl text-white">
                <Flame className="text-akxe-blood" /> Mais frequentes
              </h3>
              <p className="mb-3 text-xs text-white/40">Últimos 30 dias</p>
              {rankings.length === 0 && (
                <p className="text-sm text-white/50">Sem registros ainda.</p>
              )}
              <ul className="space-y-2">
                {rankings.slice(0, 5).map((r, i) => {
                  const aluno = data.alunos.find((a) => a.id === r.alunoId);
                  if (!aluno) return null;
                  return (
                    <li
                      key={r.alunoId}
                      className="flex items-center justify-between rounded-lg border border-white/5 bg-akxe-steel/40 p-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-display text-2xl text-akxe-silver">
                          {i + 1}
                        </span>
                        <div>
                          <div className="font-semibold text-white">
                            {aluno.nomeCompleto}
                          </div>
                          <div className="text-xs text-white/50">
                            {Math.round(r.taxa * 100)}% de presença
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-white">
                          {r.presentes}
                        </div>
                        <div className="text-[10px] uppercase text-white/40">
                          aulas
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="card">
              <h3 className="mb-3 flex items-center gap-2 font-display text-2xl text-white">
                <AlertCircle className="text-amber-400" /> Sumiu do tatame
              </h3>
              <p className="mb-3 text-xs text-white/40">
                Sem presença nos últimos 14 dias
              </p>
              {ausentes.length === 0 ? (
                <p className="text-sm text-emerald-400">Todos comparecendo!</p>
              ) : (
                <ul className="space-y-2">
                  {ausentes.slice(0, 6).map((a) => (
                    <li
                      key={a.id}
                      className="flex items-center justify-between rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-sm"
                    >
                      <div>
                        <div className="font-semibold text-white">
                          {a.nomeCompleto}
                        </div>
                        <div className="text-xs text-white/50">
                          Início: {dateBR(a.dataInicio)}
                        </div>
                      </div>
                      <a
                        href={`https://wa.me/${a.whatsapp.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-md bg-emerald-600/80 px-2 py-1 text-xs text-white"
                      >
                        Chamar
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
