import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X, Save, BookOpen } from "lucide-react";
import { useData } from "../../lib/hooks";
import { updateData } from "../../lib/storage";

// ── Constantes ──────────────────────────────────────────────────────────────
const MESES_ABREV = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];
const MESES_FULL = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];
const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

/** true se o dia da semana é Sábado (6) ou Domingo (0) */
function isWeekendDay(year: number, month: number, day: number): boolean {
  const dow = new Date(year, month, day).getDay();
  return dow === 0 || dow === 6;
}

/** Conta dias úteis (Seg–Sex) no mês */
function countWeekdays(year: number, month: number): number {
  let count = 0;
  const total = daysInMonth(year, month);
  for (let d = 1; d <= total; d++) {
    if (!isWeekendDay(year, month, d)) count++;
  }
  return count;
}

/**
 * Aulas esperadas no mês = piso(dias_úteis × aulasPorSemana / 5)
 * Usa apenas os 5 dias úteis como base, ignorando fins de semana.
 */
function aulasEsperadas(
  year: number,
  month: number,
  aulasPorSemana: number,
): number {
  return Math.floor((countWeekdays(year, month) * aulasPorSemana) / 5);
}

// ── Componente principal ─────────────────────────────────────────────────────
export default function AttendanceCalendar() {
  const data = useData();
  const now = new Date();

  const alunosAtivos = data.alunos.filter((a) => a.status === "Ativo");

  const [alunoId, setAlunoId] = useState<string>(alunosAtivos[0]?.id ?? "");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [daySelected, setDaySelected] = useState<string | null>(null);

  // Painel de edição do dia
  const [editAulas, setEditAulas] = useState(1);
  const [editObs, setEditObs] = useState("");

  const aluno = data.alunos.find((a) => a.id === alunoId);
  const todayStr = now.toISOString().slice(0, 10);

  // ── Dados do mês ────────────────────────────────────────────────────────
  const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;

  const presencasDoMes = useMemo(
    () =>
      data.presencas.filter(
        (p) => p.alunoId === alunoId && p.data.startsWith(monthKey),
      ),
    [data.presencas, alunoId, monthKey],
  );

  const presencaMap = useMemo(() => {
    const m: Record<string, (typeof presencasDoMes)[0]> = {};
    presencasDoMes.forEach((p) => {
      m[p.data] = p;
    });
    return m;
  }, [presencasDoMes]);

  // ── Stats ────────────────────────────────────────────────────────────────
  const aulasPorSemana = aluno?.aulasPorSemana ?? 0;
  const esperadas =
    aulasPorSemana > 0 ? aulasEsperadas(year, month, aulasPorSemana) : null;
  const presentes = presencasDoMes.filter((p) => p.presente).length;
  const totalAulas = presencasDoMes
    .filter((p) => p.presente)
    .reduce((s, p) => s + (p.aulasDoDia ?? 1), 0);

  const pct = esperadas
    ? Math.min(100, Math.round((presentes / esperadas) * 100))
    : null;

  // ── Grid ─────────────────────────────────────────────────────────────────
  const firstDow = new Date(year, month, 1).getDay();
  const totalDays = daysInMonth(year, month);

  const selectedPresenca = daySelected ? presencaMap[daySelected] : null;

  // Abre painel apenas para dias úteis presentes e não futuros
  const openDay = (dateStr: string) => {
    if (dateStr > todayStr) return;
    const p = presencaMap[dateStr];
    if (!p || !p.presente) return;
    setDaySelected(dateStr);
    setEditAulas(p.aulasDoDia ?? 1);
    setEditObs(p.observacao ?? "");
  };

  const saveDay = () => {
    if (!daySelected || !selectedPresenca) return;
    updateData((d) => {
      const p = d.presencas.find((x) => x.id === selectedPresenca.id);
      if (!p) return;
      p.aulasDoDia = editAulas;
      p.observacao = editObs.trim() || undefined;
    });
    setDaySelected(null);
  };

  // ── Cores ────────────────────────────────────────────────────────────────
  const freqColor =
    pct === null
      ? "text-white/50"
      : pct >= 100
        ? "text-emerald-400"
        : pct >= 70
          ? "text-amber-400"
          : "text-akxe-blood";

  const barColor =
    pct === null
      ? "bg-white/20"
      : pct >= 100
        ? "bg-emerald-500"
        : pct >= 70
          ? "bg-amber-400"
          : "bg-akxe-blood";

  return (
    <div className="space-y-5">
      {/* ── Seletor de aluno + ano ──────────────────────────────────────── */}
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[220px]">
          <label className="label">Aluno</label>
          <select
            className="select"
            value={alunoId}
            onChange={(e) => {
              setAlunoId(e.target.value);
              setDaySelected(null);
            }}
          >
            {alunosAtivos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nomeCompleto}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Ano</label>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setYear((y) => y - 1)}
              className="rounded-lg p-2 text-white/60 hover:bg-white/10"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="w-14 text-center font-bold text-white">
              {year}
            </span>
            <button
              onClick={() => setYear((y) => y + 1)}
              className="rounded-lg p-2 text-white/60 hover:bg-white/10"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ── 12 meses ────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-1.5">
        {MESES_ABREV.map((m, i) => {
          const mk = `${year}-${String(i + 1).padStart(2, "0")}`;
          const cnt = data.presencas.filter(
            (p) => p.alunoId === alunoId && p.data.startsWith(mk) && p.presente,
          ).length;
          const isActive = month === i;
          return (
            <button
              key={i}
              onClick={() => {
                setMonth(i);
                setDaySelected(null);
              }}
              className={`relative rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                isActive
                  ? "bg-akxe-blood text-white shadow shadow-akxe-blood/30"
                  : "bg-akxe-steel/40 text-white/60 hover:bg-akxe-steel hover:text-white"
              }`}
            >
              {m}
              {cnt > 0 && (
                <span
                  className={`absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold ${
                    isActive
                      ? "bg-white text-akxe-blood"
                      : "bg-akxe-blood text-white"
                  }`}
                >
                  {cnt}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Layout principal ─────────────────────────────────────────────── */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Calendário */}
        <div className="card lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-display text-2xl text-white">
              {MESES_FULL[month]}{" "}
              <span className="text-akxe-blood">{year}</span>
            </h3>
            {aluno && (
              <div className="text-right">
                <div className="text-sm font-semibold text-white/80">
                  {aluno.nomeCompleto}
                </div>
                {aulasPorSemana > 0 && (
                  <div className="text-xs text-white/40">
                    {aulasPorSemana}×/semana · {countWeekdays(year, month)} dias
                    úteis
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cabeçalho dias — Sáb e Dom com visual diferente */}
          <div className="mb-1 grid grid-cols-7 text-center">
            {DIAS_SEMANA.map((d, i) => (
              <div
                key={d}
                className={`py-1 text-[10px] font-bold uppercase tracking-widest ${
                  i === 0 || i === 6 ? "text-white/15" : "text-white/30"
                }`}
              >
                {d}
              </div>
            ))}
          </div>

          {/* Células */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDow }).map((_, i) => (
              <div key={`e${i}`} />
            ))}

            {Array.from({ length: totalDays }, (_, i) => i + 1).map((day) => {
              const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const isWeekend = isWeekendDay(year, month, day);
              const isFuture = dateStr > todayStr;
              const p = presencaMap[dateStr];
              const isPresente = p?.presente === true;
              const isAusente = p?.presente === false;
              const hasExtra = isPresente && (p?.aulasDoDia ?? 1) > 1;
              const hasObs = !!p?.observacao;
              const isSelected = daySelected === dateStr;
              const isToday = dateStr === todayStr;

              // Fins de semana: célula cinza, sem interação
              if (isWeekend) {
                return (
                  <div
                    key={day}
                    className="flex aspect-square items-center justify-center rounded-lg text-sm text-white/10 select-none"
                  >
                    {day}
                  </div>
                );
              }

              return (
                <button
                  key={day}
                  disabled={!p || isFuture}
                  onClick={() => openDay(dateStr)}
                  title={
                    isFuture
                      ? "Data futura — não é possível registrar presença"
                      : isPresente
                        ? `Presente${hasExtra ? ` · ${p?.aulasDoDia} aulas` : ""}${hasObs ? ` · ${p?.observacao}` : ""}`
                        : isAusente
                          ? "Ausente"
                          : "Sem registro"
                  }
                  className={[
                    "relative flex aspect-square items-center justify-center rounded-lg text-sm font-semibold transition",
                    isSelected ? "ring-2 ring-white" : "",
                    isFuture
                      ? "cursor-not-allowed opacity-25"
                      : isPresente
                        ? "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/35 cursor-pointer"
                        : isAusente
                          ? "bg-akxe-blood/20 text-akxe-blood cursor-default"
                          : isToday
                            ? "border border-white/20 text-white/60"
                            : "text-white/25",
                  ].join(" ")}
                >
                  {day}
                  {hasExtra && (
                    <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-akxe-silver" />
                  )}
                  {hasObs && !hasExtra && (
                    <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-amber-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legenda */}
          <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-white/40">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm bg-emerald-500/40" /> Presente
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm bg-akxe-blood/30" /> Ausente
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-akxe-silver" /> Aula
              extra
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-amber-400" /> Observação
            </span>
            <span className="flex items-center gap-1.5 text-white/20">
              Finais de semana não contam como dias de aula
            </span>
          </div>
        </div>

        {/* Painel lateral */}
        <div className="space-y-4">
          {/* Resumo */}
          <div className="card">
            <h4 className="mb-4 font-display text-xl text-white">
              Resumo — {MESES_ABREV[month]}
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-white/60">Presenças</span>
                <span className="font-bold text-emerald-400">{presentes}</span>
              </div>
              {esperadas !== null && (
                <>
                  <div className="flex justify-between">
                    <span className="text-white/60">Esperadas</span>
                    <span className="font-bold text-white">{esperadas}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Frequência</span>
                    <span className={`font-bold ${freqColor}`}>
                      {presentes}/{esperadas}
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className={`text-right text-xs ${freqColor}`}>
                    {pct}%
                  </div>

                  {/* Nota sobre cálculo */}
                  <p className="mt-1 text-[10px] text-white/25 leading-relaxed">
                    Base: {countWeekdays(year, month)} dias úteis (Seg–Sex) ×{" "}
                    {aulasPorSemana}×/semana ÷ 5
                  </p>
                </>
              )}

              {totalAulas > presentes && (
                <div className="flex justify-between border-t border-white/10 pt-2">
                  <span className="flex items-center gap-1 text-white/60">
                    <BookOpen size={12} /> Total c/ extras
                  </span>
                  <span className="font-bold text-akxe-silver">
                    {totalAulas} aulas
                  </span>
                </div>
              )}

              {!aulasPorSemana && (
                <p className="mt-2 text-xs text-white/30">
                  Defina "aulas/semana" no cadastro do aluno para ver a
                  frequência esperada.
                </p>
              )}
            </div>
          </div>

          {/* Painel de edição do dia */}
          {daySelected && selectedPresenca?.presente && (
            <div className="card border border-akxe-silver/30 animate-fade-in">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="font-display text-lg text-white">
                  Dia {parseInt(daySelected.split("-")[2])} —{" "}
                  {MESES_ABREV[parseInt(daySelected.split("-")[1]) - 1]}
                </h4>
                <button
                  onClick={() => setDaySelected(null)}
                  className="rounded-md p-1 text-white/40 hover:text-white"
                >
                  <X size={14} />
                </button>
              </div>

              <label className="label">Aulas no dia</label>
              <div className="mb-4 flex gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    onClick={() => setEditAulas(n)}
                    className={`flex-1 rounded-lg border py-2 text-sm font-bold transition ${
                      editAulas === n
                        ? "border-akxe-silver bg-akxe-silver/20 text-akxe-silver"
                        : "border-white/10 text-white/50 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>

              <label className="label">Observação</label>
              <input
                className="input mb-4 text-sm"
                placeholder="Ex.: ficou para treino extra, treino técnico…"
                value={editObs}
                onChange={(e) => setEditObs(e.target.value)}
              />

              <button onClick={saveDay} className="btn-primary w-full">
                <Save size={15} /> Salvar
              </button>
            </div>
          )}

          {/* Detalhes do mês */}
          {presencasDoMes.some(
            (p) => p.observacao || (p.aulasDoDia && p.aulasDoDia > 1),
          ) && (
            <div className="card">
              <h4 className="mb-3 font-display text-lg text-white">
                Detalhes do Mês
              </h4>
              <ul className="space-y-2">
                {presencasDoMes
                  .filter(
                    (p) => p.observacao || (p.aulasDoDia && p.aulasDoDia > 1),
                  )
                  .sort((a, b) => a.data.localeCompare(b.data))
                  .map((p) => (
                    <li key={p.id} className="flex gap-2 text-xs">
                      <span className="shrink-0 font-bold text-white/70">
                        Dia {parseInt(p.data.split("-")[2])}
                      </span>
                      <span className="text-white/50">
                        {(p.aulasDoDia ?? 1) > 1 && (
                          <span className="mr-1 font-semibold text-akxe-silver">
                            {p.aulasDoDia} aulas
                          </span>
                        )}
                        {p.observacao}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
