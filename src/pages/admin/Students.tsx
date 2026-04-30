import { useMemo, useState } from 'react';
import { Plus, Search, Trash2, MessageCircle, Pencil, X } from 'lucide-react';
import { useData } from '../../lib/hooks';
import { updateData, uid } from '../../lib/storage';
import type {
  Aluno,
  CategoriaPeso,
  Faixa,
  Modalidade,
  StatusAluno,
} from '../../lib/types';
import { ageFromBirth, brl, dateBR, pesoParaCategoria } from '../../lib/format';

const FAIXAS: Faixa[] = [
  'Branca',
  'Cinza',
  'Amarela',
  'Laranja',
  'Verde',
  'Azul',
  'Roxa',
  'Marrom',
  'Preta',
];
const CATEGORIAS: CategoriaPeso[] = [
  'Galo',
  'Pluma',
  'Pena',
  'Leve',
  'Médio',
  'Meio-Pesado',
  'Pesado',
  'Super-Pesado',
  'Pesadíssimo',
];
const MODALIDADES_AULA: Modalidade[] = ['Jiu-Jitsu', 'Muay Thai'];
const STATUS: StatusAluno[] = ['Ativo', 'Pausado', 'Cancelado'];

/** Retorna a próxima data de vencimento (YYYY-MM-DD) para o dia do mês informado */
function proximoVencimento(dia: number): string {
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth();

  const clamp = (y: number, m: number) =>
    Math.min(dia, new Date(y, m + 1, 0).getDate());

  const candidato = new Date(year, month, clamp(year, month));
  if (candidato >= now) return candidato.toISOString().slice(0, 10);

  // Já passou: próximo mês
  month++;
  if (month > 11) { month = 0; year++; }
  return new Date(year, month, clamp(year, month)).toISOString().slice(0, 10);
}

const FAIXA_COLOR: Record<Faixa, string> = {
  Branca: 'bg-white text-black',
  Cinza: 'bg-gray-300 text-black',
  Amarela: 'bg-yellow-300 text-black',
  Laranja: 'bg-orange-400 text-black',
  Verde: 'bg-green-500 text-black',
  Azul: 'bg-blue-600 text-white',
  Roxa: 'bg-purple-700 text-white',
  Marrom: 'bg-amber-800 text-white',
  Preta: 'bg-black text-white border border-akxe-silver',
};

export default function Students() {
  const data = useData();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Aluno | null>(null);
  const [creating, setCreating] = useState(false);

  const filtered = useMemo(
    () =>
      data.alunos.filter(
        (a) =>
          a.nomeCompleto.toLowerCase().includes(q.toLowerCase()) ||
          a.whatsapp.includes(q)
      ),
    [data.alunos, q]
  );

  const remove = (id: string) => {
    if (!confirm('Remover este aluno e todos os registros relacionados?')) return;
    updateData((d) => {
      d.alunos = d.alunos.filter((a) => a.id !== id);
      d.presencas = d.presencas.filter((p) => p.alunoId !== id);
      d.financeiro = d.financeiro.filter((f) => f.alunoId !== id);
      d.competicoes = d.competicoes.map((c) => ({
        ...c,
        inscricoes: c.inscricoes.filter((i) => i.alunoId !== id),
      }));
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative max-w-md flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
          />
          <input
            className="input pl-10"
            placeholder="Buscar aluno..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary">
          <Plus size={16} /> Novo aluno
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-akxe-steel text-xs uppercase tracking-wider text-white/60">
            <tr>
              <th className="px-4 py-3">Aluno</th>
              <th className="px-4 py-3">Faixa</th>
              <th className="px-4 py-3">Modalidade</th>
              <th className="px-4 py-3">Peso</th>
              <th className="px-4 py-3">Mensalidade</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr
                key={a.id}
                className="border-t border-white/5 transition hover:bg-akxe-steel/40"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{a.nomeCompleto}</span>
                    {(ageFromBirth(a.dataNascimento) ?? 99) < 12 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
                        🧒 Criança
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-white/50">
                    {a.whatsapp} · {ageFromBirth(a.dataNascimento)} anos
                    {a.responsavel ? ` · resp. ${a.responsavel}` : ''}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`badge ${FAIXA_COLOR[a.faixa]}`}
                  >
                    {a.faixa} {a.grau}º
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {(a.modalidades ?? []).map((m) => (
                      <span
                        key={m}
                        className={`badge text-[10px] ${
                          m === 'Jiu-Jitsu'
                            ? 'bg-akxe-silver/20 text-akxe-silver'
                            : m === 'Muay Thai'
                            ? 'bg-akxe-blood/20 text-akxe-ember'
                            : 'bg-sky-500/20 text-sky-300'
                        }`}
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-white/80">
                  {a.peso} kg · <span className="text-white/50">{a.categoriaPeso}</span>
                </td>
                <td className="px-4 py-3 text-white/80">
                  {brl(a.mensalidadeValor)}
                  <div className="text-xs text-white/50">
                    vence dia {a.diaVencimento}
                    {a.aulasPorSemana ? ` · ${a.aulasPorSemana}×/semana` : ''}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`badge ${
                      a.status === 'Ativo'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : a.status === 'Pausado'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-white/10 text-white/40'
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <a
                      href={`https://wa.me/${a.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded p-2 text-emerald-400 hover:bg-emerald-500/10"
                      title="WhatsApp"
                    >
                      <MessageCircle size={16} />
                    </a>
                    <button
                      onClick={() => setEditing(a)}
                      className="rounded p-2 text-white/60 hover:bg-white/10"
                      title="Editar"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => remove(a.id)}
                      className="rounded p-2 text-white/60 hover:bg-akxe-blood/20 hover:text-akxe-ember"
                      title="Remover"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-white/50">
                  Nenhum aluno cadastrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(editing || creating) && (
        <StudentModal
          aluno={editing}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
        />
      )}
    </div>
  );
}

function StudentModal({
  aluno,
  onClose,
}: {
  aluno: Aluno | null;
  onClose: () => void;
}) {
  const [form, setForm] = useState<Aluno>(
    aluno ?? {
      id: uid('alu'),
      nomeCompleto: '',
      whatsapp: '',
      dataNascimento: '',
      peso: 70,
      categoriaPeso: 'Médio',
      faixa: 'Branca',
      grau: 0,
      modalidades: ['Jiu-Jitsu'],
      responsavel: '',
      whatsappResponsavel: '',
      dataInicio: new Date().toISOString().slice(0, 10),
      status: 'Ativo',
      mensalidadeValor: 220,
      diaVencimento: 5,
    }
  );

  const idade = ageFromBirth(form.dataNascimento);
  const isMenor = idade !== undefined && idade < 18;
  const isAdulto = idade !== undefined && idade >= 15;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validação extra: modalidades obrigatórias
    if ((form.modalidades ?? []).length === 0) {
      alert('Selecione ao menos uma modalidade.');
      return;
    }

    // Validação extra: responsável obrigatório se menor de 18
    if (isMenor) {
      if (!form.responsavel?.trim()) {
        alert('Aluno menor de 18 anos: o nome do responsável é obrigatório.');
        return;
      }
      if (!form.whatsappResponsavel?.trim()) {
        alert('Aluno menor de 18 anos: o WhatsApp do responsável é obrigatório.');
        return;
      }
    }

    updateData((d) => {
      const idx = d.alunos.findIndex((a) => a.id === form.id);
      if (idx >= 0) {
        d.alunos[idx] = form;
      } else {
        d.alunos.unshift(form);
        d.financeiro.unshift({
          id: uid('fin'),
          alunoId: form.id,
          alunoNome: form.nomeCompleto,
          tipo: 'Mensalidade',
          descricao: 'Mensalidade do mês',
          valor: form.mensalidadeValor,
          vencimento: proximoVencimento(form.diaVencimento),
          status: 'Pendente',
        });
      }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur">
      <form
        onSubmit={submit}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-akxe-coal p-6"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md p-2 text-white/60 hover:bg-white/10"
        >
          <X size={18} />
        </button>
        <h3 className="mb-6 font-display text-3xl text-white">
          {aluno ? 'Editar aluno' : 'Novo aluno'}
        </h3>

        {/* Banner de aviso para menores */}
        {isMenor && (
          <div className="mb-5 flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
            <span className="mt-0.5 text-base">⚠️</span>
            <div>
              <strong>Aluno menor de {idade} anos.</strong> O nome e o WhatsApp do
              responsável são <strong>obrigatórios</strong> para concluir o cadastro.
            </div>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">

          {/* 1. Nome completo */}
          <Field label="Nome completo" full>
            <input
              required
              className="input"
              placeholder="Nome completo do aluno"
              value={form.nomeCompleto}
              onChange={(e) => setForm({ ...form, nomeCompleto: e.target.value })}
            />
          </Field>

          {/* 2. Nome do Responsável */}
          <Field label={isMenor ? 'Nome do Responsável *' : 'Nome do Responsável'}>
            <input
              required={isMenor}
              className={`input ${isMenor && !form.responsavel?.trim() ? 'border-amber-500/60 focus:border-amber-400 focus:ring-amber-400/30' : ''}`}
              placeholder={isMenor ? 'Obrigatório para menores de 18' : 'Somente se menor de idade'}
              value={form.responsavel ?? ''}
              onChange={(e) => setForm({ ...form, responsavel: e.target.value })}
            />
          </Field>

          {/* 3. WhatsApp do aluno */}
          <Field label="WhatsApp do Aluno">
            <input
              required
              className="input"
              placeholder="(21) 99999-9999"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            />
          </Field>

          {/* 4. WhatsApp do Responsável */}
          <Field label={isMenor ? 'WhatsApp do Responsável *' : 'WhatsApp do Responsável'}>
            <input
              required={isMenor}
              className={`input ${isMenor && !form.whatsappResponsavel?.trim() ? 'border-amber-500/60 focus:border-amber-400 focus:ring-amber-400/30' : ''}`}
              placeholder={isMenor ? 'Obrigatório para menores de 18' : 'Somente se menor de idade'}
              value={form.whatsappResponsavel ?? ''}
              onChange={(e) => setForm({ ...form, whatsappResponsavel: e.target.value })}
            />
          </Field>

          {/* 5. Data de Nascimento */}
          <Field label="Data de Nascimento *">
            <input
              type="date"
              required
              className="input"
              value={form.dataNascimento}
              onChange={(e) => {
                const dataNascimento = e.target.value;
                const novaIdade = ageFromBirth(dataNascimento);
                const novaAdulto = novaIdade !== undefined && novaIdade >= 15;
                setForm((prev) => ({
                  ...prev,
                  dataNascimento,
                  modalidades: novaAdulto
                    ? (prev.modalidades ?? []).filter((m) => m !== 'Infantil')
                    : prev.modalidades ?? [],
                }));
              }}
            />
          </Field>

          {/* 6. Peso */}
          <Field label="Peso (kg)">
            <input
              type="number"
              step="0.1"
              className="input"
              value={form.peso}
              onChange={(e) => {
                const peso = parseFloat(e.target.value);
                setForm({
                  ...form,
                  peso,
                  categoriaPeso: isNaN(peso) ? form.categoriaPeso : pesoParaCategoria(peso),
                });
              }}
            />
          </Field>

          <Field label="Categoria">
            <select
              className="select"
              value={form.categoriaPeso}
              onChange={(e) =>
                setForm({ ...form, categoriaPeso: e.target.value as CategoriaPeso })
              }
            >
              {CATEGORIAS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="Faixa">
            <select
              className="select"
              value={form.faixa}
              onChange={(e) => setForm({ ...form, faixa: e.target.value as Faixa })}
            >
              {FAIXAS.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </Field>

          <Field label="Grau">
            <input
              type="number"
              min={0}
              max={4}
              className="input"
              value={form.grau}
              onChange={(e) => setForm({ ...form, grau: parseInt(e.target.value || '0') })}
            />
          </Field>

          <Field label="Modalidades" full>
            <div className="flex flex-wrap gap-2 pt-1">
              {MODALIDADES_AULA.map((m) => {
                const selected = (form.modalidades ?? []).includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      const current = form.modalidades ?? [];
                      const next = selected
                        ? current.filter((x) => x !== m)
                        : [...current, m];
                      setForm({ ...form, modalidades: next });
                    }}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      selected
                        ? m === 'Jiu-Jitsu'
                          ? 'border-akxe-silver bg-akxe-silver/20 text-akxe-silver'
                          : 'border-akxe-blood bg-akxe-blood/20 text-akxe-ember'
                        : 'border-white/10 bg-akxe-steel/40 text-white/50 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${selected ? 'bg-current' : 'bg-white/20'}`} />
                    {m}
                  </button>
                );
              })}
            </div>
            {(form.modalidades ?? []).filter((m) => m !== 'Infantil').length === 0 && (
              <p className="mt-1 text-xs text-akxe-blood">Selecione ao menos uma modalidade.</p>
            )}

            {/* Tag Infantil — só aparece se idade < 15 ou desconhecida */}
            {!isAdulto && (
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const current = form.modalidades ?? [];
                    const hasInfantil = current.includes('Infantil');
                    setForm({
                      ...form,
                      modalidades: hasInfantil
                        ? current.filter((x) => x !== 'Infantil')
                        : [...current, 'Infantil'],
                    });
                  }}
                  className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    (form.modalidades ?? []).includes('Infantil')
                      ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                      : 'border-white/10 bg-akxe-steel/40 text-white/50 hover:border-white/30 hover:text-white'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${(form.modalidades ?? []).includes('Infantil') ? 'bg-current' : 'bg-white/20'}`} />
                  Infantil
                </button>
                <span className="text-xs text-white/40">Categoria (não conta como aula extra)</span>
              </div>
            )}

            {(form.modalidades ?? []).filter((m) => m !== 'Infantil').length > 1 && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-akxe-silver">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-akxe-silver" />
                Aluno pratica {(form.modalidades ?? []).filter((m) => m !== 'Infantil').length} modalidades — mensalidade é o valor total.
              </p>
            )}
          </Field>

          <Field label="Data de início">
            <input
              type="date"
              className="input"
              value={form.dataInicio}
              onChange={(e) => setForm({ ...form, dataInicio: e.target.value })}
            />
          </Field>

          <Field label="Status">
            <select
              className="select"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as StatusAluno })
              }
            >
              {STATUS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>

          <Field label="Mensalidade (R$)">
            <input
              type="number"
              step="0.01"
              className="input"
              value={form.mensalidadeValor}
              onChange={(e) =>
                setForm({ ...form, mensalidadeValor: parseFloat(e.target.value) })
              }
            />
          </Field>

          <Field label="Dia de vencimento">
            <input
              type="number"
              min={1}
              max={31}
              className="input"
              value={form.diaVencimento}
              onChange={(e) =>
                setForm({ ...form, diaVencimento: parseInt(e.target.value || '5') })
              }
            />
          </Field>

          <Field label="Aulas por semana" full>
            <div className="flex flex-wrap items-center gap-2">
              {[2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setForm({ ...form, aulasPorSemana: n })}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    form.aulasPorSemana === n
                      ? 'border-akxe-blood bg-akxe-blood/20 text-akxe-ember'
                      : 'border-white/10 bg-akxe-steel/40 text-white/50 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {n}×
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={14}
                className="input w-24"
                placeholder="Outro"
                value={form.aulasPorSemana && ![2, 3, 4, 5].includes(form.aulasPorSemana) ? form.aulasPorSemana : ''}
                onChange={(e) => {
                  const v = parseInt(e.target.value);
                  if (!isNaN(v) && v > 0) setForm({ ...form, aulasPorSemana: v });
                }}
              />
              {form.aulasPorSemana && (
                <span className="text-sm text-white/50">
                  {form.aulasPorSemana} aula{form.aulasPorSemana > 1 ? 's' : ''} por semana
                </span>
              )}
            </div>
          </Field>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancelar
          </button>
          <button type="submit" className="btn-primary">
            {aluno ? 'Salvar alterações' : 'Cadastrar aluno'}
          </button>
        </div>

        {aluno && (
          <div className="mt-4 text-xs text-white/40">
            Cadastrado em {dateBR(aluno.dataInicio)}
          </div>
        )}
      </form>
    </div>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? 'md:col-span-2' : ''}>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
