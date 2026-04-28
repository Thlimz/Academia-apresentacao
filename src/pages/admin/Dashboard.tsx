import {
  Users,
  Inbox,
  CalendarCheck,
  AlertTriangle,
  Trophy,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react';
import KpiCard from '../../components/admin/KpiCard';
import { useData } from '../../lib/hooks';
import { brl, dateBR } from '../../lib/format';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const data = useData();
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const alunosAtivos = data.alunos.filter((a) => a.status === 'Ativo').length;
  const leadsMes = data.leads.filter(
    (l) => new Date(l.dataCadastro) >= monthStart
  ).length;
  const aulasExperimentais = data.leads.filter(
    (l) => l.status === 'Aula marcada'
  ).length;
  const inadimplentes = data.financeiro.filter((f) => f.status === 'Atrasado');
  const proximasComp = data.competicoes
    .filter((c) => c.status !== 'Encerrado')
    .sort((a, b) => a.data.localeCompare(b.data));
  const receitaPrevista = data.alunos
    .filter((a) => a.status === 'Ativo')
    .reduce((s, a) => s + a.mensalidadeValor, 0);

  // semana — últimos 7 dias
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const presencasSemana = data.presencas.filter(
    (p) => new Date(p.data + 'T12:00:00') >= sevenDaysAgo
  );
  const presentes = presencasSemana.filter((p) => p.presente).length;
  const total = presencasSemana.length;
  const taxaPresenca = total === 0 ? 0 : Math.round((presentes / total) * 100);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          tone="emerald"
          label="Alunos ativos"
          value={alunosAtivos}
          icon={<Users className="text-emerald-400" size={20} />}
          hint={`${data.alunos.length} no total`}
        />
        <KpiCard
          tone="gold"
          label="Leads do mês"
          value={leadsMes}
          icon={<Inbox className="text-akxe-silver" size={20} />}
          hint={`${data.leads.filter((l) => l.status === 'Novo lead').length} novos sem contato`}
        />
        <KpiCard
          tone="blood"
          label="Aulas experimentais"
          value={aulasExperimentais}
          icon={<CalendarCheck className="text-akxe-ember" size={20} />}
          hint="Marcadas e aguardando"
        />
        <KpiCard
          tone="amber"
          label="Inadimplentes"
          value={inadimplentes.length}
          icon={<AlertTriangle className="text-amber-400" size={20} />}
          hint={brl(inadimplentes.reduce((s, f) => s + f.valor, 0))}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-2xl text-white">Próximas competições</h3>
            <Link
              to="/admin/competitions"
              className="text-xs uppercase tracking-wider text-akxe-silver hover:underline"
            >
              Ver todas →
            </Link>
          </div>
          {proximasComp.length === 0 ? (
            <p className="text-sm text-white/50">Nenhuma competição agendada.</p>
          ) : (
            <ul className="space-y-3">
              {proximasComp.slice(0, 4).map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between rounded-lg border border-white/5 bg-akxe-steel/40 p-3"
                >
                  <div className="flex items-center gap-3">
                    <Trophy size={18} className="text-akxe-silver" />
                    <div>
                      <div className="font-semibold text-white">{c.nome}</div>
                      <div className="text-xs text-white/50">
                        {dateBR(c.data)} · {c.local}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      c.status === 'Confirmado'
                        ? 'bg-akxe-blood/20 text-akxe-ember'
                        : 'bg-akxe-silver/20 text-akxe-silver'
                    }`}
                  >
                    {c.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-2xl text-white">Receita prevista</h3>
            <TrendingUp className="text-emerald-400" size={20} />
          </div>
          <div className="font-display text-4xl text-akxe-silver">{brl(receitaPrevista)}</div>
          <p className="mt-1 text-xs text-white/50">Mensalidades dos alunos ativos</p>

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
              {presentes} presenças em {total} aulas registradas
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-4 font-display text-2xl text-white">Últimos leads</h3>
          {data.leads.length === 0 ? (
            <p className="text-sm text-white/50">Nenhum lead ainda.</p>
          ) : (
            <ul className="space-y-2">
              {data.leads.slice(0, 5).map((l) => (
                <li
                  key={l.id}
                  className="flex items-center justify-between rounded-lg border border-white/5 bg-akxe-steel/40 p-3 text-sm"
                >
                  <div>
                    <div className="font-semibold text-white">{l.nome}</div>
                    <div className="text-xs text-white/50">
                      {l.modalidade} · {l.origem} · {dateBR(l.dataCadastro)}
                    </div>
                  </div>
                  <span
                    className={`badge ${statusToneLead(l.status)}`}
                  >
                    {l.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h3 className="mb-4 font-display text-2xl text-white">Inadimplentes</h3>
          {inadimplentes.length === 0 ? (
            <p className="text-sm text-emerald-400">Nenhum atraso. Tudo em dia!</p>
          ) : (
            <ul className="space-y-2">
              {inadimplentes.map((f) => (
                <li
                  key={f.id}
                  className="flex items-center justify-between rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-sm"
                >
                  <div>
                    <div className="font-semibold text-white">
                      {f.alunoNome ?? f.descricao}
                    </div>
                    <div className="text-xs text-white/50">
                      Vence em {dateBR(f.vencimento)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-amber-400">{brl(f.valor)}</div>
                    <div className="text-[10px] uppercase text-amber-300">{f.status}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function statusToneLead(status: string) {
  switch (status) {
    case 'Novo lead':
      return 'bg-akxe-blood/20 text-akxe-ember';
    case 'Contatado':
      return 'bg-akxe-silver/20 text-akxe-silver';
    case 'Aula marcada':
      return 'bg-blue-500/20 text-blue-300';
    case 'Compareceu':
      return 'bg-emerald-500/20 text-emerald-300';
    case 'Virou aluno':
      return 'bg-emerald-500/30 text-emerald-200';
    case 'Não compareceu':
    case 'Perdido':
      return 'bg-white/10 text-white/50';
    default:
      return 'bg-white/10 text-white/60';
  }
}
