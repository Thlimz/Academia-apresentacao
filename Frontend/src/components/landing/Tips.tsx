import { Play } from "lucide-react";

const VIDEOS = [
  {
    titulo: "Ezekiel choke",
    descricao: "Estrangulamento básico aplicado da montada — domínio total.",
    nivel: "Iniciante",
    thumb:
      "https://images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&w=900&q=80",
  },
  {
    titulo: "Passagem de guarda 100kg",
    descricao: "Como passar a guarda fechada com pressão e timing.",
    nivel: "Intermediário",
    thumb:
      "https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?auto=format&fit=crop&w=900&q=80",
  },
  {
    titulo: "Kimura do guard",
    descricao: "Setup detalhado da kimura partindo da meia-guarda.",
    nivel: "Avançado",
    thumb:
      "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=80",
  },
  {
    titulo: "Tesoura para as costas",
    descricao: "Raspagem clássica do Jiu-Jitsu — eficiente em todos os níveis.",
    nivel: "Infantil",
    thumb:
      "https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=900&q=80",
  },
];

export default function Tips() {
  return (
    <section id="dicas" className="bg-akxe-black py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-eyebrow">Conteúdo do Mestre</span>
            <h2 className="section-title">Dicas e técnicas</h2>
            <p className="max-w-xl text-white/70">
              Vídeos curtos com técnicas básicas e posições ensinadas pelo
              professor.
            </p>
          </div>
          <a
            href="https://www.instagram.com/akxejacarepagua_/"
            target="_blank"
            rel="noreferrer"
            className="btn-ghost text-sm"
          >
            Ver todos no Instagram
          </a>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {VIDEOS.map((v) => (
            <article
              key={v.titulo}
              className="group cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-akxe-coal transition hover:border-akxe-blood/60"
            >
              <div className="relative">
                <img
                  src={v.thumb}
                  alt={v.titulo}
                  className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100">
                  <div className="rounded-full bg-akxe-blood p-4 shadow-lg shadow-akxe-blood/50">
                    <Play className="text-white" size={22} fill="white" />
                  </div>
                </div>
                <div className="absolute left-3 top-3 rounded-full bg-akxe-silver px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-akxe-black">
                  {v.nivel}
                </div>
              </div>
              <div className="p-4">
                <h3 className="mb-1 font-display text-xl text-white">
                  {v.titulo}
                </h3>
                <p className="text-sm text-white/60">{v.descricao}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
