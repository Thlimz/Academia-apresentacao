import { Award, Flame, Heart, Target } from "lucide-react";

export default function About() {
  return (
    <section id="sobre" className="bg-akxe-black py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid gap-16 md:grid-cols-2 md:items-center">
          <div className="relative">
            <div className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-akxe-silver/30 to-akxe-blood/30 blur-2xl" />
            <img
              src="/frame-and-strong-arm.webp"
              alt="Mestre Sua Academia — Faixa Preta"
              className="relative w-full rounded-2xl border border-white/10 object-cover object-top"
              style={{ aspectRatio: "4/5" }}
            />
            <div className="absolute -bottom-6 -right-6 hidden rounded-2xl border border-akxe-silver/30 bg-akxe-coal p-6 shadow-2xl md:block">
              <div className="font-display text-5xl text-akxe-silver">15+</div>
              <div className="text-xs uppercase tracking-widest text-white/60">
                Anos formando atletas
              </div>
            </div>
          </div>

          <div>
            <span className="section-eyebrow">Sobre o Mestre</span>
            <h2 className="section-title">
              Mestre <span className="text-akxe-blood">Sua Academia</span>
            </h2>
            <p className="mb-6 text-lg text-white/80">
              <strong className="text-akxe-silver">Faixa Preta</strong> com mais
              de 20 anos de dedicação ao Jiu-Jitsu, formado por uma das
              linhagens mais respeitadas do Brasil. Competidor ativo, professor
              por vocação.
            </p>

            <div className="mb-8 grid gap-4 sm:grid-cols-2">
              <Item
                icon={<Award className="text-akxe-silver" size={22} />}
                title="Graduação"
              >
                Faixa Preta — 3º grau
              </Item>
              <Item
                icon={<Flame className="text-akxe-blood" size={22} />}
                title="Experiência"
              >
                +20 anos no tatame
              </Item>
              <Item
                icon={<Target className="text-akxe-silver" size={22} />}
                title="Conquistas"
              >
                Campeão estadual e mundial master
              </Item>
              <Item
                icon={<Heart className="text-akxe-blood" size={22} />}
                title="Filosofia"
              >
                Técnica, respeito e evolução constante
              </Item>
            </div>

            <blockquote className="border-l-4 border-akxe-blood bg-akxe-coal/60 p-5 italic text-white/80">
              "O tatame ensina o que a vida cobra: paciência, humildade e
              coragem para começar de novo todos os dias."
            </blockquote>
          </div>
        </div>

        {/* História do time */}
        <div className="mt-24 grid gap-8 md:grid-cols-3">
          <Pillar
            title="Origem"
            text="A Sua Academia nasceu da união de atletas e amigos com um propósito claro: formar campeões dentro e fora do tatame, com técnica e família."
          />
          <Pillar
            title="Valores"
            text="Disciplina, respeito, lealdade e evolução. Cada faixa é conquistada com horas de trabalho, suor e companheirismo."
          />
          <Pillar
            title="Missão"
            text="Transformar vidas através das artes marciais — do iniciante ao competidor de elite, todos têm seu espaço aqui."
          />
        </div>
      </div>
    </section>
  );
}

function Item({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-white/5 bg-akxe-coal/50 p-4">
      {icon}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-white/50">
          {title}
        </div>
        <div className="text-sm text-white">{children}</div>
      </div>
    </div>
  );
}

function Pillar({ title, text }: { title: string; text: string }) {
  return (
    <div className="card transition hover:border-akxe-blood/50">
      <div className="mb-3 font-display text-3xl text-akxe-silver">{title}</div>
      <p className="text-sm text-white/70">{text}</p>
    </div>
  );
}
