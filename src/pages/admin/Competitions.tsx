import { useState } from 'react';
import { Plus, Trophy, MapPin, Calendar, Trash2, X, Users } from 'lucide-react';
import { useData } from '../../lib/hooks';
import { updateData, uid } from '../../lib/storage';
import type {
  Competicao,
  Modalidade,
  StatusCompeticao,
  StatusInscricao,
} from '../../lib/types';
import { brl, dateBR } from '../../lib/format';

const STATUS_COMP: StatusCompeticao[] = ['Confirmado', 'Previsto', 'Encerrado'];
const STATUS_INSC: StatusInscricao[] = ['Pago', 'Pendente'];
const MODALIDADES_COMP: Modalidade[] = ['Jiu-Jitsu', 'Muay Thai'];

export default function Competitions() {
  const data = useData();
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const remove = (id: string) => {
    if (!confirm('Excluir esta competição?')) return;
    updateData((d) => {
      d.competicoes = d.competicoes.filter((c) => c.id !== id);
    });
  };

  const sorted = [...data.competicoes].sort((a, b) => b.data.localeCompare(a.data));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <button onClick={() => setCreating(true)} className="btn-primary">
          <Plus size={16} /> Nova competição
        </button>
      </div>

      {creating && <CreateForm onClose={() => setCreating(false)} />}

      <div className="grid gap-4">
        {sorted.length === 0 && (
          <div className="card text-center text-white/50">
            Nenhuma competição cadastrada.
          </div>
        )}

        {sorted.map((c) => {
          const total = c.inscricoes.reduce((s, i) => s + i.valor, 0);
          const pagos = c.inscricoes
            .filter((i) => i.status === 'Pago' || i.status === 'Medalhou')
            .reduce((s, i) => s + i.valor, 0);

          return (
            <div key={c.id} className="card">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <Trophy
                      className={
                        c.status === 'Encerrado' ? 'text-white/40' : 'text-akxe-silver'
                      }
                    />
                    <h3 className="font-display text-2xl text-white">{c.nome}</h3>
                    <span
                      className={`badge ${
                        c.status === 'Confirmado'
                          ? 'bg-akxe-blood/20 text-akxe-ember'
                          : c.status === 'Previsto'
                          ? 'bg-akxe-silver/20 text-akxe-silver'
                          : 'bg-white/10 text-white/50'
                      }`}
                    >
                      {c.status}
                    </span>
                    {c.modalidade && (
                      <span className={`badge ${
                        c.modalidade === 'Jiu-Jitsu'
                          ? 'bg-akxe-silver/20 text-akxe-silver'
                          : 'bg-akxe-blood/20 text-akxe-ember'
                      }`}>
                        {c.modalidade}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-white/70">
                    <span className="flex items-center gap-2">
                      <Calendar size={14} /> {dateBR(c.data)}
                    </span>
                    <span className="flex items-center gap-2">
                      <MapPin size={14} /> {c.local}
                    </span>
                    <span>
                      {c.inscricoes.length} aluno(s) · {brl(pagos)} de {brl(total)}{' '}
                      pagos
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setOpenId(openId === c.id ? null : c.id)}
                    className="btn-ghost text-xs"
                  >
                    {openId === c.id
                      ? 'Fechar'
                      : c.status === 'Encerrado'
                      ? <><Users size={14} className="inline mr-1" />Participantes</>
                      : 'Inscrições'}
                  </button>
                  <button
                    onClick={() => remove(c.id)}
                    className="rounded-md bg-white/5 p-2 text-white/60 hover:bg-akxe-blood/20 hover:text-akxe-ember"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {openId === c.id && (
                c.status === 'Encerrado'
                  ? <Participantes competicao={c} />
                  : <Inscricoes competicao={c} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Inscricoes({ competicao }: { competicao: Competicao }) {
  const data = useData();
  const [alunoId, setAlunoId] = useState('');
  const [valor, setValor] = useState(150);

  const addInscricao = () => {
    if (!alunoId) return;
    updateData((d) => {
      const c = d.competicoes.find((x) => x.id === competicao.id);
      if (!c) return;
      if (c.inscricoes.some((i) => i.alunoId === alunoId)) return;
      c.inscricoes.push({ alunoId, valor, status: 'Pendente', inscrito: false });
    });
    setAlunoId('');
  };

  const setStatus = (aId: string, status: StatusInscricao) => {
    updateData((d) => {
      const c = d.competicoes.find((x) => x.id === competicao.id);
      const i = c?.inscricoes.find((y) => y.alunoId === aId);
      if (i) i.status = status;
    });
  };

  const setInscrito = (aId: string, inscrito: boolean) => {
    updateData((d) => {
      const c = d.competicoes.find((x) => x.id === competicao.id);
      const i = c?.inscricoes.find((y) => y.alunoId === aId);
      if (i) i.inscrito = inscrito;
    });
  };

  const setResultado = (aId: string, resultado: string) => {
    updateData((d) => {
      const c = d.competicoes.find((x) => x.id === competicao.id);
      const i = c?.inscricoes.find((y) => y.alunoId === aId);
      if (i) i.resultado = resultado;
    });
  };

  const remove = (aId: string) => {
    updateData((d) => {
      const c = d.competicoes.find((x) => x.id === competicao.id);
      if (!c) return;
      c.inscricoes = c.inscricoes.filter((i) => i.alunoId !== aId);
    });
  };

  return (
    <div className="mt-4 border-t border-white/10 pt-4">
      <div className="mb-3 flex flex-wrap items-end gap-2">
        <div className="flex-1 min-w-[200px]">
          <label className="label">Aluno</label>
          <select
            className="select"
            value={alunoId}
            onChange={(e) => setAlunoId(e.target.value)}
          >
            <option value="">Selecione...</option>
            {data.alunos
              .filter(
                (a) =>
                  !competicao.inscricoes.some((i) => i.alunoId === a.id) &&
                  (!competicao.modalidade ||
                    (a.modalidades ?? []).includes(competicao.modalidade))
              )
              .map((a) => (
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
            className="input"
            value={valor}
            onChange={(e) => setValor(parseFloat(e.target.value || '0'))}
          />
        </div>
        <button onClick={addInscricao} className="btn-primary">
          <Plus size={16} /> Inscrever
        </button>
      </div>

      {competicao.inscricoes.length === 0 ? (
        <p className="text-sm text-white/50">Nenhum aluno inscrito.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-white/5">
          <table className="w-full text-sm">
            <thead className="bg-akxe-steel text-xs uppercase tracking-wider text-white/60">
              <tr>
                <th className="px-3 py-2 text-left">Aluno</th>
                <th className="px-3 py-2 text-left">Valor</th>
                <th className="px-3 py-2 text-center">Inscrito</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Resultado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {competicao.inscricoes.map((i) => {
                const aluno = data.alunos.find((a) => a.id === i.alunoId);
                return (
                  <tr key={i.alunoId} className="border-t border-white/5">
                    <td className="px-3 py-2 text-white">
                      {aluno?.nomeCompleto ?? '—'}
                    </td>
                    <td className="px-3 py-2 text-white/70">{brl(i.valor)}</td>
                    <td className="px-3 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={i.inscrito ?? false}
                        onChange={(e) => setInscrito(i.alunoId, e.target.checked)}
                        className="h-4 w-4 cursor-pointer accent-emerald-500"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        className="select text-xs"
                        value={i.status === 'Inscrito' || i.status === 'Competiu' || i.status === 'Medalhou' ? 'Pendente' : i.status}
                        onChange={(e) =>
                          setStatus(i.alunoId, e.target.value as StatusInscricao)
                        }
                      >
                        {STATUS_INSC.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="input text-xs"
                        placeholder="Ex: Ouro"
                        defaultValue={i.resultado ?? ''}
                        onBlur={(e) => setResultado(i.alunoId, e.target.value)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <button
                        onClick={() => remove(i.alunoId)}
                        className="rounded p-1 text-white/50 hover:text-akxe-ember"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Participantes({ competicao }: { competicao: Competicao }) {
  const data = useData();

  return (
    <div className="mt-4 border-t border-white/10 pt-4">
      <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/40">
        <Users size={13} /> {competicao.inscricoes.length} participante(s)
      </h4>

      {competicao.inscricoes.length === 0 ? (
        <p className="text-sm text-white/50">Nenhum participante registrado.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-white/5">
          <table className="w-full text-sm">
            <thead className="bg-akxe-steel text-xs uppercase tracking-wider text-white/60">
              <tr>
                <th className="px-3 py-2 text-left">Aluno</th>
                <th className="px-3 py-2 text-left">Valor</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Resultado</th>
              </tr>
            </thead>
            <tbody>
              {competicao.inscricoes.map((i) => {
                const aluno = data.alunos.find((a) => a.id === i.alunoId);
                return (
                  <tr key={i.alunoId} className="border-t border-white/5">
                    <td className="px-3 py-2 font-semibold text-white">
                      {aluno?.nomeCompleto ?? '—'}
                    </td>
                    <td className="px-3 py-2 text-white/70">{brl(i.valor)}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`badge ${
                          i.status === 'Medalhou'
                            ? 'bg-amber-500/20 text-amber-400'
                            : i.status === 'Competiu'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-white/10 text-white/50'
                        }`}
                      >
                        {i.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-white/70">
                      {i.resultado ?? '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CreateForm({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({
    nome: '',
    data: new Date().toISOString().slice(0, 10),
    local: '',
    status: 'Previsto' as StatusCompeticao,
    modalidade: 'Jiu-Jitsu' as Modalidade,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    updateData((d) => {
      d.competicoes.unshift({
        id: uid('cmp'),
        nome: form.nome,
        data: form.data,
        local: form.local,
        status: form.status,
        modalidade: form.modalidade,
        inscricoes: [],
      });
    });
    onClose();
  };

  return (
    <form onSubmit={submit} className="card relative grid gap-4 p-5 md:grid-cols-4">
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 rounded p-1 text-white/40 hover:text-white"
      >
        <X size={16} />
      </button>
      <div className="md:col-span-2">
        <label className="label">Nome do campeonato</label>
        <input
          required
          className="input"
          value={form.nome}
          onChange={(e) => setForm({ ...form, nome: e.target.value })}
        />
      </div>
      <div>
        <label className="label">Modalidade</label>
        <select
          className="select"
          value={form.modalidade}
          onChange={(e) => setForm({ ...form, modalidade: e.target.value as Modalidade })}
        >
          {MODALIDADES_COMP.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Status</label>
        <select
          className="select"
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value as StatusCompeticao })}
        >
          {STATUS_COMP.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Data</label>
        <input
          type="date"
          required
          className="input"
          value={form.data}
          onChange={(e) => setForm({ ...form, data: e.target.value })}
        />
      </div>
      <div className="md:col-span-3">
        <label className="label">Local</label>
        <input
          required
          className="input"
          value={form.local}
          onChange={(e) => setForm({ ...form, local: e.target.value })}
        />
      </div>
      <div className="flex items-end">
        <button type="submit" className="btn-primary w-full">
          Criar
        </button>
      </div>
    </form>
  );
}
