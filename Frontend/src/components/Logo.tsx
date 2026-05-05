import { useState } from "react";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

const SIZE = {
  sm: { svg: "h-9 w-9", text: "text-lg" },
  md: { svg: "h-12 w-12", text: "text-2xl" },
  lg: { svg: "h-16 w-16", text: "text-3xl" },
};

/**
 * Caminho do arquivo da logo oficial AKXE BJJ (PNG).
 * Servido a partir de `public/Logoakxe.png`.
 * Se o arquivo não existir, o componente cai automaticamente no SVG.
 */
const LOGO_SRC = "/frame-and-strong-arm.webp";

/**
 * Componente que carrega a imagem oficial da logo AKXE BJJ.
 * Faz fallback automático para o emblema SVG (`AkxeBadge`) caso a imagem
 * não esteja presente em `public/akxe-logo.png`.
 */
export function LogoImage({
  className = "",
  alt = "Sua Academia BJJ — Jiu Jitsu Academy",
}: {
  className?: string;
  alt?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <AkxeBadge className={className} />;
  return (
    <img
      src={LOGO_SRC}
      alt={alt}
      className={`${className} object-contain`}
      onError={() => setFailed(true)}
      draggable={false}
    />
  );
}

/**
 * Inline horizontal Logo: eagle + "AKXE BJJ" wordmark.
 * Use no Header, Footer e Sidebar do CRM.
 */
export default function Logo({
  className = "",
  showText = true,
  size = "md",
}: LogoProps) {
  const s = SIZE[size];
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <LogoImage className={`${s.svg} rounded-full`} />
      {showText && (
        <div
          className={`font-display ${s.text} leading-none tracking-[0.12em]`}
        >
          <span className="text-white">Sua Academia</span>
          <span className="text-akxe-blood">BJJ</span>
        </div>
      )}
    </div>
  );
}

/**
 * Eagle head silhouette — branca com bico inferior vermelho.
 * Usado isolado como marca d'água ou dentro do AkxeBadge.
 */
export function EagleMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 80"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Sua Academia eagle"
    >
      {/* Cabeça branca da águia, perfil olhando à esquerda, com 3 espinhos de plumagem na parte de trás */}
      <path
        d="M 62 6
           C 78 4, 92 12, 94 22
           L 80 26
           L 96 32
           L 82 38
           L 96 46
           L 80 50
           L 86 60
           L 64 58
           L 50 60
           L 32 55
           L 14 50
           L 4 45
           C 1 43, 1 40, 5 38
           L 22 36
           L 34 30
           L 40 22
           L 46 12
           C 52 6, 58 4, 62 6 Z"
        fill="#ffffff"
      />

      {/* Bico inferior aberto — vermelho */}
      <path
        d="M 4 45
           L 26 51
           L 34 55
           L 22 53
           L 10 50 Z"
        fill="#c8102e"
      />

      {/* Sombra dentro do bico */}
      <path
        d="M 12 48 L 28 52 L 26 54 L 16 51 Z"
        fill="#7a0a1c"
        opacity="0.6"
      />

      {/* Olho */}
      <circle cx="50" cy="24" r="2.4" fill="#08080a" />
      <circle cx="50.5" cy="23.5" r="0.7" fill="#fff" />

      {/* Linha de separação do bico (definição) */}
      <path
        d="M 6 42 L 26 42 L 36 36"
        stroke="#08080a"
        strokeWidth="0.8"
        fill="none"
        opacity="0.4"
      />
    </svg>
  );
}

/**
 * Emblema circular completo da AKXE BJJ — replica a logo:
 * círculo preto com gradiente, anéis "JPA" (topo) e "SINCE 2001" (base),
 * águia branca com bico vermelho e wordmark "AKXE BJJ".
 */
export function AkxeBadge({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Sua Academia BJJ — JPA — Since 2001"
    >
      <defs>
        <radialGradient id="badgeBg" cx="50%" cy="50%" r="62%">
          <stop offset="0%" stopColor="#3d3d44" />
          <stop offset="50%" stopColor="#1f1f25" />
          <stop offset="100%" stopColor="#08080a" />
        </radialGradient>
        <radialGradient id="innerBg" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#15151a" />
          <stop offset="100%" stopColor="#020203" />
        </radialGradient>
        <path
          id="akxe-top-arc"
          d="M 38 100 A 62 62 0 0 1 162 100"
          fill="none"
        />
        <path
          id="akxe-bottom-arc"
          d="M 38 100 A 62 62 0 0 0 162 100"
          fill="none"
        />
      </defs>

      {/* Disco externo com gradiente */}
      <circle cx="100" cy="100" r="98" fill="url(#badgeBg)" />

      {/* Anéis decorativos sutis */}
      <circle
        cx="100"
        cy="100"
        r="93"
        fill="none"
        stroke="#3a3a42"
        strokeWidth="0.8"
        opacity="0.85"
      />
      <circle
        cx="100"
        cy="100"
        r="88"
        fill="none"
        stroke="#2c2c32"
        strokeWidth="0.6"
        opacity="0.7"
      />
      <circle
        cx="100"
        cy="100"
        r="66"
        fill="none"
        stroke="#3a3a42"
        strokeWidth="0.8"
        opacity="0.65"
      />

      {/* Texto curvo JPA no topo */}
      <text
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="12"
        fontWeight="800"
        letterSpacing="9"
        fill="#6b6b72"
      >
        <textPath href="#akxe-top-arc" startOffset="50%" textAnchor="middle">
          JPA
        </textPath>
      </text>

      {/* Texto curvo SINCE 2001 na base */}
      <text
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="10"
        fontWeight="800"
        letterSpacing="6"
        fill="#6b6b72"
      >
        <textPath href="#akxe-bottom-arc" startOffset="50%" textAnchor="middle">
          SINCE 2001
        </textPath>
      </text>

      {/* Disco interno preto */}
      <circle cx="100" cy="100" r="62" fill="url(#innerBg)" />

      {/* Águia centrada na metade superior do disco interno */}
      <g transform="translate(58, 50) scale(0.84)">
        <EagleHeadInner />
      </g>

      {/* Wordmark AKXE BJJ */}
      <text
        x="100"
        y="146"
        textAnchor="middle"
        fontFamily="Bebas Neue, Impact, sans-serif"
        fontSize="14"
        fontWeight="900"
        letterSpacing="1"
      >
        <tspan fill="#ffffff">Sua Academia</tspan>
        <tspan fill="#c8102e">BJJ</tspan>
      </text>
    </svg>
  );
}

/** Versão da águia usada dentro do badge (sem wrapper svg) */
function EagleHeadInner() {
  return (
    <>
      <path
        d="M 62 6
           C 78 4, 92 12, 94 22
           L 80 26
           L 96 32
           L 82 38
           L 96 46
           L 80 50
           L 86 60
           L 64 58
           L 50 60
           L 32 55
           L 14 50
           L 4 45
           C 1 43, 1 40, 5 38
           L 22 36
           L 34 30
           L 40 22
           L 46 12
           C 52 6, 58 4, 62 6 Z"
        fill="#ffffff"
      />
      <path d="M 4 45 L 26 51 L 34 55 L 22 53 L 10 50 Z" fill="#c8102e" />
      <path
        d="M 12 48 L 28 52 L 26 54 L 16 51 Z"
        fill="#7a0a1c"
        opacity="0.6"
      />
      <circle cx="50" cy="24" r="2.4" fill="#08080a" />
      <circle cx="50.5" cy="23.5" r="0.7" fill="#fff" />
      <path
        d="M 6 42 L 26 42 L 36 36"
        stroke="#08080a"
        strokeWidth="0.8"
        fill="none"
        opacity="0.4"
      />
    </>
  );
}
