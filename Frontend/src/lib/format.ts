import type { CategoriaPeso } from "./types";

/** Retorna a categoria de peso do BJJ baseada no peso em kg */
export function pesoParaCategoria(peso: number): CategoriaPeso {
  if (peso <= 57) return "Galo";
  if (peso <= 61) return "Pluma";
  if (peso <= 66) return "Pena";
  if (peso <= 70) return "Leve";
  if (peso <= 77) return "Médio";
  if (peso <= 85) return "Meio-Pesado";
  if (peso <= 94) return "Pesado";
  if (peso <= 120) return "Super-Pesado";
  return "Pesadíssimo";
}

export function brl(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function dateBR(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("pt-BR");
}

export function ageFromBirth(iso?: string): number | undefined {
  if (!iso) return undefined;
  const birth = new Date(iso);
  if (Number.isNaN(birth.getTime())) return undefined;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}
