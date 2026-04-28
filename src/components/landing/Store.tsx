import { ShoppingBag } from 'lucide-react';

const PRODUTOS = [
  {
    nome: 'Kimono AKXE',
    preco: 'R$ 480',
    img: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=600&q=80',
    cat: 'Kimono',
  },
  {
    nome: 'Rash Guard Oficial',
    preco: 'R$ 180',
    img: 'https://images.unsplash.com/photo-1517438476312-10d79c351ec6?auto=format&fit=crop&w=600&q=80',
    cat: 'Rash Guard',
  },
  {
    nome: 'Patch Bordado',
    preco: 'R$ 35',
    img: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=600&q=80',
    cat: 'Patch',
  },
  {
    nome: 'Caneleira Pro',
    preco: 'R$ 220',
    img: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=600&q=80',
    cat: 'Caneleira',
  },
  {
    nome: 'Luva de Muay Thai',
    preco: 'R$ 320',
    img: 'https://images.unsplash.com/photo-1591117207239-788bf8de6c3b?auto=format&fit=crop&w=600&q=80',
    cat: 'Luva',
  },
  {
    nome: 'Camiseta Treino',
    preco: 'R$ 90',
    img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80',
    cat: 'Camiseta',
  },
];

export default function Store() {
  return (
    <section id="loja" className="bg-akxe-black py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-12 text-center">
          <span className="section-eyebrow">Loja do Time</span>
          <h2 className="section-title">Vista a equipe</h2>
          <p className="mx-auto max-w-2xl text-white/70">
            Kimono, rash guard, patch, equipamentos e camisetas oficiais AKXE. Encomende direto
            com o professor.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUTOS.map((p) => (
            <article
              key={p.nome}
              className="group overflow-hidden rounded-xl border border-white/10 bg-akxe-coal transition hover:border-akxe-silver/50"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={p.img}
                  alt={p.nome}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
                <span className="absolute left-3 top-3 rounded-full bg-akxe-black/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-akxe-silver backdrop-blur">
                  {p.cat}
                </span>
              </div>
              <div className="flex items-center justify-between p-5">
                <div>
                  <h3 className="font-display text-xl text-white">{p.nome}</h3>
                  <div className="text-sm text-akxe-silver">{p.preco}</div>
                </div>
                <a
                  href="https://wa.me/5511999999999?text=Quero%20comprar"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md bg-akxe-blood px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow hover:bg-akxe-ember"
                >
                  <ShoppingBag size={14} className="inline" /> Comprar
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
