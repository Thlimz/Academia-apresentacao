import { Instagram, MapPin, MessageCircle, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../Logo";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-akxe-black py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 text-sm text-white/60">
              Equipe profissional de Jiu-Jitsu, Muay Thai e Infantil.
              Disciplina, técnica e família.
            </p>
          </div>

          <div>
            <h4 className="mb-4 font-display text-xl text-akxe-silver">
              Endereço
            </h4>
            <p className="flex items-start gap-2 text-sm text-white/70">
              <MapPin size={16} className="mt-0.5 shrink-0 text-akxe-blood" />
              Estr. do Rio Grande, 1579
              <br />
              Taquara — Rio de Janeiro / RJ
              <br />
              CEP 22720-011
            </p>
          </div>

          <div>
            <h4 className="mb-4 font-display text-xl text-akxe-silver">
              Horários
            </h4>
            <p className="flex items-start gap-2 text-sm text-white/70">
              <Clock size={16} className="mt-0.5 shrink-0 text-akxe-blood" />
              Seg–Sex: 07h – 22h
              <br />
              Sáb: 08h – 13h
            </p>
          </div>

          <div>
            <h4 className="mb-4 font-display text-xl text-akxe-silver">
              Contato
            </h4>
            <div className="space-y-2 text-sm text-white/70">
              <a
                href="https://wa.me/5511999999999"
                className="flex items-center gap-2 transition hover:text-white"
              >
                <MessageCircle size={16} className="text-akxe-blood" />
                (11) 99999-9999
              </a>
              <a
                href="https://www.instagram.com/akxejacarepagua_/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 transition hover:text-white"
              >
                <Instagram size={16} className="text-akxe-blood" />
                @akxejacarepagua_
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/40 md:flex-row">
          <p>
            © {new Date().getFullYear()} Sua Academia BJJ Team — Todos os direitos
            reservados.
          </p>
          <Link to="/login" className="transition hover:text-akxe-silver">
            Entrar →
          </Link>
        </div>
      </div>
    </footer>
  );
}
