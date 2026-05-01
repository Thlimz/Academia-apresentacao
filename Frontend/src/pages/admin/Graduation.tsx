import { useMemo, useState } from "react";
import { Award, Save } from "lucide-react";
import { useData } from "../../lib/hooks";
import { updateData } from "../../lib/storage";
import type { Aluno, Faixa } from "../../lib/types";
import { dateBR } from "../../lib/format";

const FAIXAS: Faixa[] = [
  "Branca",
  "Cinza",
  "Amarela",
  "Laranja",
  "Verde",
  "Azul",
  "Roxa",
  "Marrom",
  "Preta",
];

const FAIXA_COLOR: Record<Faixa, string> = {
  Branca: "bg-white text-black",
  Cinza: "bg-gray-300 text-black",
  Amarela: "bg-yellow-300 text-black",
  Laranja: "bg-orange-400 text-black",
  Verde: "bg-green-500 text-black",
  Azul: "bg-blue-600 text-white",
  Roxa: "bg-purple-700 text-white",
  Marrom: "bg-amber-800 text-white",
  Preta: "bg-black text-white border border-akxe-silver",
};

export default function Graduation() {
  const data = useData();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<Aluno>>({});

  const ordenados = useMemo(
    () =>
      [...data.alunos].sort((a, b) => {
        const ordA = FAIXAS.indexOf(a.faixa) * 5 + a.grau;
        const ordB = FAIXAS.indexOf(b.faixa) * 5 + b.grau;
        return ordB - ordA;
      }),
    [data.alunos],
  );

  const startEdit = (a: Aluno) => {
    setEditing(a.id);
    setDraft({
      faixa: a.faixa,
      grau: a.grau,
      ultimaGraduacao: a.ultimaGraduacao,
      proximaGraduacaoPrevista: a.proximaGraduacaoPrevista,
      observacoesGraduacao: a.observacoesGraduacao,
    });
  };

  const save = (id: string) => {
    updateData((d) => {
      const idx = d.alunos.findIndex((a) => a.id === id);
      if (idx >= 0) {
        d.alunos[idx] = { ...d.alunos[idx], ...draft };
      }
    });
    setEditing(null);
    setDraft({});
  };

  const previstas = ordenados.filter((a) => {
    if (!a.proximaGraduacaoPrevista) return false;
    const d = new Date(a.proximaGraduacaoPrevista);
    const today = new Date();
    const diff = (d.getTime() - today.getTime()) / 86400000;
    return diff < 90 && diff > -30 && a.status === "Ativo";
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card border-akxe-silver/40 bg-gradient-to-br from-akxe-silver/10 to-transparent">
          <div className="text-xs uppercase tracking-widest text-white/50">
            Total
          </div>
          <div className="font-display text-4xl text-akxe-silver">
            {data.alunos.length}
          </div>
        </div>
        <div className="card border-akxe-blood/40 bg-gradient-to-br from-akxe-blood/10 to-transparent">
          <div className="text-xs uppercase tracking-widest text-white/50">
            Faixas pretas
          </div>
          <div className="font-display text-4xl text-white">
            {data.alunos.filter((a) => a.faixa === "Preta").length}
          </div>
        </div>
        <div className="card">
          <div className="text-xs uppercase tracking-widest text-white/50">
            Próximas graduações
          </div>
          <div className="font-display text-4xl text-akxe-silver">
            {previstas.length}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-akxe-steel text-xs uppercase tracking-wider text-white/60">
            <tr>
              <th className="px-4 py-3 text-left">Aluno</th>
              <th className="px-4 py-3 text-left">Faixa atual</th>
              <th className="px-4 py-3 text-left">Última graduação</th>
              <th className="px-4 py-3 text-left">Próxima prevista</th>
              <th className="px-4 py-3 text-left">Observações</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {ordenados.map((a) => {
              const isEdit = editing === a.id;
              return (
                <tr key={a.id} className="border-t border-white/5">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">
                      {a.nomeCompleto}
                    </div>
                    <div className="text-xs text-white/50">
                      Início {dateBR(a.dataInicio)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {isEdit ? (
                      <div className="flex gap-2">
                        <select
                          className="select text-xs"
                          value={draft.faixa}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              faixa: e.target.value as Faixa,
                            })
                          }
                        >
                          {FAIXAS.map((f) => (
                            <option key={f}>{f}</option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={0}
                          max={4}
                          className="input w-16 text-xs"
                          value={draft.grau ?? 0}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              grau: parseInt(e.target.value || "0"),
                            })
                          }
                        />
                      </div>
                    ) : (
                      <span className={`badge ${FAIXA_COLOR[a.faixa]}`}>
                        {a.faixa} {a.grau}º
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-white/70">
                    {isEdit ? (
                      <input
                        type="date"
                        className="input text-xs"
                        value={draft.ultimaGraduacao ?? ""}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            ultimaGraduacao: e.target.value,
                          })
                        }
                      />
                    ) : (
                      dateBR(a.ultimaGraduacao)
                    )}
                  </td>
                  <td className="px-4 py-3 text-white/70">
                    {isEdit ? (
                      <input
                        type="date"
                        className="input text-xs"
                        value={draft.proximaGraduacaoPrevista ?? ""}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            proximaGraduacaoPrevista: e.target.value,
                          })
                        }
                      />
                    ) : (
                      dateBR(a.proximaGraduacaoPrevista)
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-white/60">
                    {isEdit ? (
                      <textarea
                        className="textarea text-xs"
                        rows={2}
                        value={draft.observacoesGraduacao ?? ""}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            observacoesGraduacao: e.target.value,
                          })
                        }
                      />
                    ) : (
                      a.observacoesGraduacao || "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {isEdit ? (
                      <div className="flex gap-1">
                        <button
                          onClick={() => save(a.id)}
                          className="rounded bg-akxe-blood px-2 py-1 text-xs text-white hover:bg-akxe-ember"
                        >
                          <Save size={12} className="inline" /> Salvar
                        </button>
                        <button
                          onClick={() => {
                            setEditing(null);
                            setDraft({});
                          }}
                          className="rounded bg-white/10 px-2 py-1 text-xs"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEdit(a)}
                        className="rounded bg-white/5 px-3 py-1 text-xs text-white/70 hover:bg-white/10 hover:text-white"
                      >
                        Editar
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {previstas.length > 0 && (
        <div className="card border-akxe-silver/30 bg-gradient-to-br from-akxe-silver/5 to-transparent">
          <h3 className="mb-3 font-display text-2xl text-akxe-silver">
            Em vias de graduação (próximos 90 dias)
          </h3>
          <ul className="space-y-2">
            {previstas.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between rounded-lg border border-akxe-silver/20 bg-akxe-coal/60 p-3 text-sm"
              >
                <div>
                  <div className="font-semibold text-white">
                    {a.nomeCompleto}
                  </div>
                  <div className="text-xs text-white/50">
                    {a.faixa} {a.grau}º · próx.{" "}
                    {dateBR(a.proximaGraduacaoPrevista)}
                  </div>
                </div>
                <Award className="text-akxe-silver" size={20} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
