import { Calendar as CalendarIcon, MapPin } from 'lucide-react';
import { useData } from '../../lib/hooks';
import { dateBR } from '../../lib/format';

export default function Calendar() {
  const data = useData();
  const upcoming = data.competicoes
    .filter((c) => c.status !== 'Encerrado')
    .sort((a, b) => a.data.localeCompare(b.data));

  return (
    <section id="campeonatos" className="bg-akxe-coal py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-12 text-center">
          <span className="section-eyebrow">Calendário</span>
          <h2 className="section-title">Próximos campeonatos</h2>
          <p className="mx-auto max-w-2xl text-white/70">
            A AKXE está sempre representada nos principais eventos. Acompanhe o calendário e
            venha competir com a equipe.
          </p>
        </div>

        {upcoming.length === 0 && (
          <div className="card text-center text-white/60">
            Nenhum campeonato cadastrado no momento.
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((c) => {
            const isConfirmed = c.status === 'Confirmado';
            return (
              <div
                key={c.id}
                className={`card relative overflow-hidden transition hover:-translate-y-1 ${
                  isConfirmed ? 'border-akxe-blood/40' : ''
                }`}
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1 ${
                    isConfirmed ? 'bg-akxe-blood' : 'bg-akxe-silver'
                  }`}
                />
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h3 className="font-display text-2xl text-white">{c.nome}</h3>
                  <span
                    className={`badge ${
                      isConfirmed
                        ? 'bg-akxe-blood/20 text-akxe-ember'
                        : 'bg-akxe-silver/20 text-akxe-silver'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
                <div className="space-y-2 text-sm text-white/80">
                  <div className="flex items-center gap-2">
                    <CalendarIcon size={16} className="text-akxe-silver" />
                    {dateBR(c.data)}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-akxe-silver" />
                    {c.local}
                  </div>
                  <div className="pt-2 text-xs uppercase tracking-wider text-white/50">
                    {c.inscricoes.length} aluno(s) inscrito(s)
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
