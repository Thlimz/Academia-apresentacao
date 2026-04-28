import { useState } from 'react';
import { Baby, User, Users, Zap } from 'lucide-react';

const TURMAS = [
  {
    id: 'jiu',
    nome: 'Jiu-Jitsu',
    icon: <Users className="text-akxe-silver" />,
    grade: [
      { dia: 'Segunda', horarios: ['07:00 — Adulto', '19:00 — Iniciante', '20:30 — Avançado'] },
      { dia: 'Terça', horarios: ['18:00 — Infantil', '19:30 — Adulto', '21:00 — Competição'] },
      { dia: 'Quarta', horarios: ['07:00 — Adulto', '19:00 — Iniciante', '20:30 — Feminino'] },
      { dia: 'Quinta', horarios: ['18:00 — Infantil', '19:30 — Adulto', '21:00 — Competição'] },
      { dia: 'Sexta', horarios: ['19:00 — Treino livre', '20:30 — Sparring'] },
      { dia: 'Sábado', horarios: ['09:00 — Aberta para todos', '10:30 — Drilling'] },
    ],
  },
  {
    id: 'muay',
    nome: 'Muay Thai',
    icon: <Zap className="text-akxe-blood" />,
    grade: [
      { dia: 'Segunda', horarios: ['18:00 — Iniciante', '19:30 — Avançado'] },
      { dia: 'Quarta', horarios: ['18:00 — Iniciante', '19:30 — Avançado'] },
      { dia: 'Sexta', horarios: ['18:00 — Técnica', '19:30 — Sparring'] },
      { dia: 'Sábado', horarios: ['08:00 — Condicionamento'] },
    ],
  },
  {
    id: 'def',
    nome: 'Defesa Pessoal',
    icon: <User className="text-akxe-silver" />,
    grade: [
      { dia: 'Terça', horarios: ['17:00 — Feminino'] },
      { dia: 'Quinta', horarios: ['17:00 — Feminino'] },
      { dia: 'Sábado', horarios: ['11:00 — Aberta'] },
    ],
  },
  {
    id: 'kids',
    nome: 'Infantil',
    icon: <Baby className="text-akxe-blood" />,
    grade: [
      { dia: 'Terça', horarios: ['18:00 — 5 a 9 anos', '19:00 — 10 a 14 anos'] },
      { dia: 'Quinta', horarios: ['18:00 — 5 a 9 anos', '19:00 — 10 a 14 anos'] },
      { dia: 'Sábado', horarios: ['10:00 — Todas as idades'] },
    ],
  },
];

export default function Schedule() {
  const [active, setActive] = useState(TURMAS[0].id);
  const turma = TURMAS.find((t) => t.id === active)!;

  return (
    <section id="aulas" className="bg-akxe-coal py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-12 text-center">
          <span className="section-eyebrow">Aulas e Horários</span>
          <h2 className="section-title">Escolha sua modalidade</h2>
          <p className="mx-auto max-w-2xl text-white/70">
            Turmas separadas por nível, idade e modalidade. Sempre com professor faixa preta no
            tatame.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap justify-center gap-3">
          {TURMAS.map((t) => (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className={`flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-semibold uppercase tracking-wider transition ${
                active === t.id
                  ? 'border-akxe-blood bg-akxe-blood text-white shadow-lg shadow-akxe-blood/30'
                  : 'border-white/10 bg-akxe-steel text-white/70 hover:border-akxe-silver/40 hover:text-white'
              }`}
            >
              {t.icon}
              {t.nome}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-3">
          {turma.grade.map((dia) => (
            <div
              key={dia.dia}
              className="card transition hover:border-akxe-blood/50 hover:bg-akxe-steel"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="font-display text-2xl text-akxe-silver">{dia.dia}</div>
                <div className="rounded-full bg-akxe-blood/10 px-2 py-1 text-[10px] font-bold uppercase text-akxe-ember">
                  {turma.nome}
                </div>
              </div>
              <ul className="space-y-2">
                {dia.horarios.map((h) => (
                  <li
                    key={h}
                    className="flex items-center gap-2 text-sm text-white/85"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-akxe-blood" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
