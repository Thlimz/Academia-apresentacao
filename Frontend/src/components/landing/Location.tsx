import { useState } from "react";
import { MapPin, Navigation, Maximize2, X } from "lucide-react";

const ENDERECO =
  "Estr. do Rio Grande, 1579 - Taquara, Rio de Janeiro - RJ, 22720-011";
const MAPS_EMBED =
  "https://maps.google.com/maps?q=Estr.+do+Rio+Grande,+1579,+Taquara,+Rio+de+Janeiro,+RJ,+22720-011&t=&z=16&ie=UTF8&iwloc=&output=embed";
const MAPS_LINK =
  "https://www.google.com/maps/search/?api=1&query=Estr.+do+Rio+Grande,+1579+-+Taquara,+Rio+de+Janeiro+-+RJ,+22720-011";

export default function Location() {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <section id="localizacao" className="bg-akxe-coal py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            {/* Informações */}
            <div>
              <span className="section-eyebrow">Onde treinamos</span>
              <h2 className="section-title">Localização</h2>
              <p className="mb-8 text-lg text-white/80">
                Estamos esperando você no tatame. Venha conhecer o espaço,
                conversar com o professor e fazer sua aula experimental.
              </p>

              <div className="space-y-4">
                <Item
                  icon={<MapPin className="text-akxe-blood" />}
                  title="Endereço"
                >
                  {ENDERECO}
                </Item>
                <Item
                  icon={<Navigation className="text-akxe-silver" />}
                  title="Bairro"
                >
                  Taquara — Rio de Janeiro / RJ
                </Item>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={MAPS_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                >
                  <Navigation size={18} /> Abrir no Google Maps
                </a>
                <button
                  onClick={() => setExpanded(true)}
                  className="btn-ghost flex items-center gap-2"
                >
                  <Maximize2 size={16} /> Expandir mapa
                </button>
              </div>
            </div>

            {/* Mapa travado — clique para expandir */}
            <div
              className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/10 shadow-2xl"
              onClick={() => setExpanded(true)}
              role="button"
              aria-label="Expandir mapa"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setExpanded(true)}
            >
              {/* iframe do mapa */}
              <iframe
                title="Mapa Sua Academia BJJ — travado"
                src={MAPS_EMBED}
                className="pointer-events-none h-[420px] w-full grayscale-[30%] contrast-110 transition duration-500 group-hover:grayscale-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />

              {/* Overlay que trava a interação e mostra hint */}
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 opacity-0 backdrop-blur-[1px] transition duration-300 group-hover:opacity-100">
                <div className="flex items-center gap-2 rounded-full bg-akxe-black/80 px-5 py-2.5 text-sm font-semibold text-white shadow-lg ring-1 ring-white/20 backdrop-blur">
                  <Maximize2 size={16} className="text-akxe-blood" />
                  Clique para expandir
                </div>
              </div>

              {/* Badge de endereço no canto inferior */}
              <div className="absolute bottom-0 left-0 right-0 flex items-center gap-2 bg-gradient-to-t from-akxe-black/90 to-transparent p-4 pt-8">
                <MapPin size={14} className="shrink-0 text-akxe-blood" />
                <span className="truncate text-xs text-white/80">
                  {ENDERECO}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modal expandido */}
      {expanded && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setExpanded(false)}
        >
          <div
            className="relative h-[85vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header do modal */}
            <div className="flex items-center justify-between bg-akxe-black/95 px-5 py-3">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-akxe-blood" />
                <span className="text-sm font-semibold text-white">
                  {ENDERECO}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={MAPS_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 rounded-md bg-akxe-blood/20 px-3 py-1.5 text-xs font-semibold text-akxe-ember transition hover:bg-akxe-blood/40"
                >
                  <Navigation size={13} /> Abrir Maps
                </a>
                <button
                  onClick={() => setExpanded(false)}
                  className="rounded-md p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
                  aria-label="Fechar mapa"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* iframe interativo no modal */}
            <iframe
              title="Mapa Sua Academia BJJ — expandido"
              src={MAPS_EMBED}
              className="h-[calc(100%-52px)] w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </>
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
