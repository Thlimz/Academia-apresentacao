import type { AppData } from './types';

const KEY = 'akxe-crm:v1';

const EMPTY: AppData = {
  leads: [],
  alunos: [],
  presencas: [],
  competicoes: [],
  financeiro: [],
  usuarios: [],
};

export function loadData(): AppData {
  const raw = localStorage.getItem(KEY);
  if (!raw) return { ...EMPTY };
  try {
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return { ...EMPTY, ...parsed };
  } catch {
    return { ...EMPTY };
  }
}

export function saveData(data: AppData) {
  localStorage.setItem(KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent('akxe:data-changed'));
}

export function updateData(mutator: (data: AppData) => AppData | void) {
  const current = loadData();
  const next = mutator(current) ?? current;
  saveData(next);
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function resetData() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent('akxe:data-changed'));
}
