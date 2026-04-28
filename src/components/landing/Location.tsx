import { MapPin, Navigation } from 'lucide-react';

export default function Location() {
  const endereco =
    'Rua Exemplo, 1234 — Vila Madalena, São Paulo/SP, CEP 05435-000';
  const referencia = 'Dentro da Academia Iron Fitness — 2º andar';
  const mapsQuery = encodeURIComponent('AKXE BJJ Vila Madalena São Paulo');

  return (
    <section id="localizacao" className="bg-akxe-coal py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid gap-12 md:grid-cols-2 md:items-center">
          <div>
            <span className="section-eyebrow">Onde treinamos</span>
            <h2 className="section-title">Localização</h2>
            <p className="mb-8 text-lg text-white/80">
              Estamos esperando você no tatame. Venha conhecer o espaço, conversar com o
              professor e fazer sua aula experimental.
            </p>

            <div className="space-y-4">
              <Item icon={<MapPin className="text-akxe-blood" />} title="Endereço">
                {endereco}
              </Item>
              <Item icon={<Navigation className="text-akxe-silver" />} title="Referência">
                {referencia}
              </Item>
            </div>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
              target="_blank"
              rel="noreferrer"
              className="btn-primary mt-8"
            >
              <Navigation size={18} /> Abrir no Google Maps
            </a>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
            <iframe
              title="Mapa AKXE"
              src={`https://maps.google.com/maps?q=${mapsQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
              className="h-[420px] w-full grayscale-[40%] contrast-110"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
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
    <div className="flex items-start gap-4 rounded-lg border border-white/10 bg-akxe-steel/60 p-4">
      <div className="rounded-md bg-akxe-black p-2">{icon}</div>
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-white/50">
          {title}
        </div>
        <div className="text-white">{children}</div>
      </div>
    </div>
  );
}
