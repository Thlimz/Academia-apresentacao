export const CATEGORIAS_PRODUTO = [
  'kimono',
  'rash_guard',
  'patch',
  'caneleira',
  'luva',
] as const;

export type CategoriaProduto = (typeof CATEGORIAS_PRODUTO)[number];

const CAT_LABELS: Record<string, string> = {
  kimono: 'Kimono',
  rash_guard: 'Rash Guard',
  patch: 'Patch',
  caneleira: 'Caneleira',
  luva: 'Luva',
};

export function formatCategoria(cat: string): string {
  return CAT_LABELS[cat] ?? cat;
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
