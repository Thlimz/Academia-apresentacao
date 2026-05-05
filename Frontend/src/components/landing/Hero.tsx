import { ArrowRight, Instagram } from "lucide-react";
import { LogoImage } from "../Logo";

export default function Hero() {
  return (
    <section
      id="topo"
      className="relative flex min-h-screen items-center overflow-hidden pt-24"
    >
      {/* Foto da equipe — fundo principal */}
      <div className="absolute inset-0">
        <img
          src="/frame-and-strong-arm.webp"
          alt="Equipe Sua Academia BJJ"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Overlay esquerda → direita para legibilidade do texto */}
        <div className="absolute inset-0 bg-gradient-to-r from-akxe-black via-akxe-black/75 to-akxe-black/30" />
        {/* Fade de baixo para suavizar o pé da seção */}
        <div className="absolute inset-0 bg-gradient-to-t from-akxe-black via-transparent to-akxe-black/40" />
      </div>

      {/* Pattern decorativo sutil */}
      <div className="absolute inset-0 bg-mat-pattern opacity-50" />

      {/* LOGO principal — sólida, centralizada na lateral direita */}
      <div className="absolute right-[6%] top-1/2 z-[2] hidden -translate-y-1/2 md:block lg:right-[10%] xl:right-[14%]">
        <div className="relative">
          {/* Camadas de iluminação branca em volta — efeito spotlight */}
          <div className="absolute inset-0 -m-40 rounded-full bg-white/[0.06] blur-3xl" />
          <div className="absolute inset-0 -m-24 rounded-full bg-white/[0.12] blur-3xl" />
          <div className="absolute inset-0 -m-12 rounded-full bg-white/[0.18] blur-2xl" />
          <div className="absolute inset-0 -m-4 rounded-full bg-white/[0.10] blur-xl" />

          <LogoImage className="relative h-[420px] w-[420px] [filter:drop-shadow(0_0_24px_rgba(255,255,255,0.25))_drop-shadow(0_0_60px_rgba(255,255,255,0.15))]" />
        </div>
      </div>

      {/* Conteúdo textual à esquerda */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-12 md:px-8">
        <div className="max-w-xl animate-slide-up">
          <span className="section-eyebrow">
            Equipe Profissional · Since 2001
          </span>
          <h1 className="mb-6 text-5xl font-bold uppercase leading-[0.95] md:text-7xl">
            <span className="text-white">Aprenda</span>
            <br />
            <span className="bg-gradient-to-r from-akxe-silver via-akxe-ember to-akxe-blood bg-clip-text text-transparent">
              Jiu-Jitsu
            </span>
            <br />
            <span className="text-white/90">Muay Thai &amp;</span>
            <br />
            <span className="text-white">Infantil</span>
          </h1>
          <p className="mb-8 max-w-lg text-lg text-white/80">
            Treine com uma equipe profissional. Da primeira aula à faixa preta —
            disciplina, técnica e resultado.
          </p>

          <div className="flex flex-nowrap items-center gap-3">
            <a href="#agendar" className="btn-primary">
              Agendar Aula Experimental <ArrowRight size={18} />
            </a>
            <a
              href="https://www.instagram.com/akxejacarepagua_/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram @akxejacarepagua_"
              title="@akxejacarepagua_"
              className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-md border border-white/20 bg-white/5 text-white backdrop-blur transition hover:border-akxe-blood hover:bg-akxe-blood/20"
            >
              <Instagram size={20} />
            </a>
          </div>

          <div className="mt-12 grid max-w-md grid-cols-3 gap-6">
            <Stat value="20+" label="Anos de equipe" />
            <Stat value="200+" label="Alunos ativos" />
            <Stat value="40+" label="Medalhas" />
          </div>
        </div>

        {/* Logo menor centralizada para mobile */}
        <div className="mt-12 flex justify-center md:hidden">
          <LogoImage className="h-72 w-72 drop-shadow-[0_15px_40px_rgba(255,255,255,0.15)]" />
        </div>
      </div>

      <a
        href="#sobre"
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-xs uppercase tracking-[0.3em] text-white/60 hover:text-white"
      >
        ↓ Conheça o time
      </a>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-3xl text-akxe-silver">{value}</div>
      <div className="text-xs uppercase tracking-wider text-white/60">
        {label}
      </div>
    </div>
  );
}
