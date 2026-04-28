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
import { ageFromBirth, brl, dateBR } from '../../lib/format';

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
const MODALIDADES: Modalidade[] = ['Jiu-Jitsu', 'Muay Thai', 'Defesa Pessoal'];
const STATUS: StatusAluno[] = ['Ativo', 'Pausado', 'Cancelado'];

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
                  <div className="font-semibold text-white">{a.nomeCompleto}</div>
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
                <td className="px-4 py-3 text-white/80">{a.modalidade}</td>
                <td className="px-4 py-3 text-white/80">
                  {a.peso} kg · <span className="text-white/50">{a.categoriaPeso}</span>
                </td>
                <td className="px-4 py-3 text-white/80">
                  {brl(a.mensalidadeValor)}
                  <div className="text-xs text-white/50">vence dia {a.diaVencimento}</div>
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
      modalidade: 'Jiu-Jitsu',
      responsavel: '',
      dataInicio: new Date().toISOString().slice(0, 10),
      status: 'Ativo',
      mensalidadeValor: 220,
      diaVencimento: 5,
    }
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    updateData((d) => {
      const idx = d.alunos.findIndex((a) => a.id === form.id);
      if (idx >= 0) d.alunos[idx] = form;
      else d.alunos.unshift(form);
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

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Nome completo" full>
            <input
              required
              className="input"
              value={form.nomeCompleto}
              onChange={(e) => setForm({ ...form, nomeCompleto: e.target.value })}
            />
          </Field>
          <Field label="WhatsApp">
            <input
              required
              className="input"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            />
          </Field>
          <Field label="Data de nascimento">
            <input
              type="date"
              className="input"
              value={form.dataNascimento}
              onChange={(e) => setForm({ ...form, dataNascimento: e.target.value })}
            />
          </Field>
          <Field label="Peso (kg)">
            <input
              type="number"
              step="0.1"
              className="input"
              value={form.peso}
              onChange={(e) => setForm({ ...form, peso: parseFloat(e.target.value) })}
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
          <Field label="Modalidade">
            <select
              className="select"
              value={form.modalidade}
              onChange={(e) =>
                setForm({ ...form, modalidade: e.target.value as Modalidade })
              }
            >
              {MODALIDADES.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
          <Field label="Responsável (se menor)">
            <input
              className="input"
              value={form.responsavel ?? ''}
              onChange={(e) => setForm({ ...form, responsavel: e.target.value })}
            />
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
