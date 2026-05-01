import { useState } from "react";
import { Plus, Scale, TrendingDown, TrendingUp } from "lucide-react";
import { useData } from "../../lib/hooks";
import { updateData } from "../../lib/storage";
import type { CategoriaPeso } from "../../lib/types";
import { dateBR } from "../../lib/format";

const CATEGORIAS: { nome: CategoriaPeso; faixa: string }[] = [
  { nome: "Galo", faixa: "até 57.5 kg" },
  { nome: "Pluma", faixa: "até 64 kg" },
  { nome: "Pena", faixa: "até 70 kg" },
  { nome: "Leve", faixa: "até 76 kg" },
  { nome: "Médio", faixa: "até 82.3 kg" },
  { nome: "Meio-Pesado", faixa: "até 88.3 kg" },
  { nome: "Pesado", faixa: "até 94.3 kg" },
  { nome: "Super-Pesado", faixa: "até 100.5 kg" },
  { nome: "Pesadíssimo", faixa: "acima de 100.5 kg" },
];

export default function WeightCategory() {
  const data = useData();
  const [selected, setSelected] = useState<string | null>(null);
  const aluno = data.alunos.find((a) => a.id === selected) ?? data.alunos[0];

  const addPesagem = (id: string) => {
    const peso = parseFloat(prompt("Peso atual (kg):") ?? "");
    if (!peso || Number.isNaN(peso)) return;
    updateData((d) => {
      const a = d.alunos.find((x) => x.id === id);
      if (!a) return;
      a.peso = peso;
      a.historicoPesagem = [
        ...(a.historicoPesagem ?? []),
        { data: new Date().toISOString().slice(0, 10), peso },
      ];
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="card lg:col-span-1">
        <h3 className="mb-3 font-display text-2xl text-white">Atletas</h3>
        <div className="max-h-[480px] space-y-1 overflow-y-auto pr-1">
          {data.alunos.map((a) => {
            const active = aluno?.id === a.id;
            return (
              <button
                key={a.id}
                onClick={() => setSelected(a.id)}
                className={`flex w-full items-center justify-between rounded-lg p-3 text-left text-sm transition ${
                  active
                    ? "bg-akxe-blood text-white"
                    : "bg-akxe-steel/40 text-white/80 hover:bg-akxe-steel"
                }`}
              >
                <div>
                  <div className="font-semibold">{a.nomeCompleto}</div>
                  <div
                    className={`text-xs ${active ? "text-white/80" : "text-white/50"}`}
                  >
                    {a.peso} kg · {a.categoriaPeso}
                  </div>
                </div>
                <Scale size={16} />
              </button>
            );
          })}
        </div>
      </div>

      {aluno && (
        <div className="space-y-4 lg:col-span-2">
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-3xl text-white">
                  {aluno.nomeCompleto}
                </h3>
                <p className="text-sm text-white/60">
                  {aluno.faixa} {aluno.grau}º ·{" "}
                  {(aluno.modalidades ?? []).join(" · ")}
                </p>
              </div>
              <button
                onClick={() => addPesagem(aluno.id)}
                className="btn-primary"
              >
                <Plus size={16} /> Nova pesagem
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-white/10 bg-akxe-steel/40 p-4">
                <div className="text-xs uppercase tracking-widest text-white/50">
                  Peso atual
                </div>
                <div className="font-display text-3xl text-akxe-silver">
                  {aluno.peso} <span className="text-base">kg</span>
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-akxe-steel/40 p-4">
                <div className="text-xs uppercase tracking-widest text-white/50">
                  Categoria
                </div>
                <div className="font-display text-3xl text-white">
                  {aluno.categoriaPeso}
                </div>
                <div className="text-xs text-white/50">
                  {
                    CATEGORIAS.find((c) => c.nome === aluno.categoriaPeso)
                      ?.faixa
                  }
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-akxe-steel/40 p-4">
                <div className="text-xs uppercase tracking-widest text-white/50">
                  Variação
                </div>
                {aluno.historicoPesagem && aluno.historicoPesagem.length > 1 ? (
                  (() => {
                    const last =
                      aluno.historicoPesagem[aluno.historicoPesagem.length - 1];
                    const first = aluno.historicoPesagem[0];
                    const diff = last.peso - first.peso;
                    return (
                      <div
                        className={`flex items-center gap-2 font-display text-3xl ${
                          diff < 0 ? "text-emerald-400" : "text-akxe-blood"
                        }`}
                      >
                        {diff < 0 ? <TrendingDown /> : <TrendingUp />}
                        {diff > 0 ? "+" : ""}
                        {diff.toFixed(1)} kg
                      </div>
                    );
                  })()
                ) : (
                  <div className="font-display text-3xl text-white/40">—</div>
                )}
              </div>
            </div>
          </div>

          <div className="card">
            <h4 className="mb-3 font-display text-xl text-white">
              Histórico de pesagem
            </h4>
            {!aluno.historicoPesagem || aluno.historicoPesagem.length === 0 ? (
              <p className="text-sm text-white/50">
                Nenhuma pesagem registrada.
              </p>
            ) : (
              <ul className="space-y-1">
                {[...aluno.historicoPesagem]
                  .sort((a, b) => b.data.localeCompare(a.data))
                  .map((h, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between rounded-md border-b border-white/5 px-3 py-2 text-sm"
                    >
                      <span className="text-white/70">{dateBR(h.data)}</span>
                      <span className="font-bold text-white">{h.peso} kg</span>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
