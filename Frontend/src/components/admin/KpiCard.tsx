import type { ReactNode } from "react";

interface KpiCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: "default" | "gold" | "blood" | "emerald" | "amber";
}

const TONES = {
  default: "border-white/10",
  gold: "border-akxe-silver/30 bg-gradient-to-br from-akxe-silver/10 to-transparent",
  blood:
    "border-akxe-blood/40 bg-gradient-to-br from-akxe-blood/15 to-transparent",
  emerald:
    "border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-transparent",
  amber:
    "border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-transparent",
};

export default function KpiCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: KpiCardProps) {
  return (
    <div className={`card p-5 ${TONES[tone]}`}>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-white/50">
            {label}
          </div>
          <div className="mt-1 font-display text-3xl text-white">{value}</div>
          {hint && <div className="mt-1 text-xs text-white/50">{hint}</div>}
        </div>
        {icon && <div className="rounded-lg bg-akxe-black/40 p-2">{icon}</div>}
      </div>
    </div>
  );
}
