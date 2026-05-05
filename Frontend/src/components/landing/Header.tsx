import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LogoImage } from "../Logo";

const NAV = [
  { href: "#sobre", label: "Sobre" },
  { href: "#aulas", label: "Aulas" },
  { href: "#dicas", label: "Dicas" },
  { href: "#campeonatos", label: "Campeonatos" },
  { href: "#loja", label: "Loja" },
  { href: "#localizacao", label: "Localização" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimeout = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openMenu = () => {
    if (closeTimeout.current) {
      window.clearTimeout(closeTimeout.current);
      closeTimeout.current = null;
    }
    setOpen(true);
  };
  const scheduleClose = () => {
    closeTimeout.current = window.setTimeout(() => setOpen(false), 220);
  };

  return (
    <>
      {/* Sidebar lateral — desktop. Recolhida mostra só a logo, expande no hover */}
      <aside
        className={`fixed left-0 top-0 z-50 hidden h-screen flex-col border-r border-white/10 backdrop-blur-md transition-[width,background] duration-300 md:flex ${
          open ? "w-72 bg-akxe-coal/95" : "w-20 bg-akxe-coal/80"
        }`}
        onMouseEnter={openMenu}
        onMouseLeave={scheduleClose}
      >
        {/* Logo no topo */}
        <a
          href="#topo"
          className="flex items-center gap-3 border-b border-white/10 px-4 py-4"
        >
          <LogoImage className="h-12 w-12 flex-shrink-0 rounded-full" />
          <div
            className={`overflow-hidden whitespace-nowrap font-display text-2xl leading-none tracking-[0.12em] transition-all duration-200 ${
              open ? "max-w-[200px] opacity-100 delay-100" : "max-w-0 opacity-0"
            }`}
          >
            <span className="text-white">Sua Academia</span>
            <span className="text-akxe-blood">BJJ</span>
          </div>
        </a>

        {/* Itens de navegação */}
        <nav className="flex-1 space-y-1 overflow-hidden p-3">
          {NAV.map((item, i) => (
            <a
              key={item.href}
              href={item.href}
              className="group flex items-center gap-4 rounded-md px-3 py-3 text-white/75 transition hover:bg-akxe-blood/15 hover:text-white"
            >
              <span className="w-6 flex-shrink-0 font-display text-sm text-akxe-blood/70 group-hover:text-akxe-blood">
                0{i + 1}
              </span>
              <span
                className={`whitespace-nowrap text-sm font-semibold uppercase tracking-wider transition-opacity duration-200 ${
                  open ? "opacity-100 delay-100" : "opacity-0"
                }`}
              >
                {item.label}
              </span>
            </a>
          ))}
        </nav>

        {/* Footer com CRM + CTA */}
        <div className="space-y-2 border-t border-white/10 p-3">
          <Link
            to="/login"
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white/60 transition hover:text-akxe-silver ${
              open ? "opacity-100 delay-100" : "opacity-0"
            }`}
          >
            <span className="w-6 flex-shrink-0 text-center">→</span>
            <span className="whitespace-nowrap">Entrar</span>
          </Link>
          <a
            href="#agendar"
            className={`btn-primary w-full whitespace-nowrap text-xs transition-all ${
              open
                ? "pointer-events-auto opacity-100 delay-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            Aula Experimental
          </a>
        </div>

        {/* Indicador visual quando recolhida */}
        <div
          className={`absolute right-0 top-1/2 -translate-y-1/2 transition-opacity duration-200 ${
            open ? "opacity-0" : "opacity-60"
          }`}
        >
          <div className="flex h-12 w-1 flex-col items-center justify-center gap-1">
            <div className="h-0.5 w-3 bg-akxe-blood" />
            <div className="h-0.5 w-2 bg-white/50" />
            <div className="h-0.5 w-3 bg-akxe-blood" />
          </div>
        </div>
      </aside>

      {/* Mobile: header no topo com hamburger */}
      <header
        className={`fixed top-0 z-50 w-full transition-all md:hidden ${
          scrolled
            ? "border-b border-white/10 bg-akxe-black/90 backdrop-blur-md"
            : "bg-transparent"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <a href="#topo" className="flex items-center gap-3">
            <LogoImage className="h-10 w-10 rounded-full" />
            <div className="font-display text-xl tracking-[0.12em] leading-none">
              <span className="text-white">Sua Academia</span>
              <span className="text-akxe-blood">BJJ</span>
            </div>
          </a>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-md border border-white/10 bg-akxe-coal/80 p-2 text-white"
            aria-label="Abrir menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <nav className="space-y-1 border-t border-white/10 bg-akxe-coal/95 px-4 py-3 backdrop-blur">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2 text-sm font-semibold uppercase tracking-wider text-white/75 hover:bg-white/5 hover:text-akxe-blood"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 border-t border-white/10 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white/60"
              >
                Entrar
              </Link>
              <a
                href="#agendar"
                onClick={() => setMobileOpen(false)}
                className="btn-primary mt-2 w-full text-sm"
              >
                Aula Experimental
              </a>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
