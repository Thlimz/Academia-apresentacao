import type { AppData } from "./types";

const KEY = "akxe-crm:v1";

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
  let data: AppData = { ...EMPTY };
  
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<AppData>;
      data = { ...EMPTY, ...parsed };
    } catch {}
  }

  // Garante que sempre existe um admin
  if (!data.usuarios || data.usuarios.length === 0) {
    data.usuarios = [
      {
        id: "usr_admin_1",
        login: "admin",
        senha: "123",
        nome: "Administrador",
        role: "admin",
        dataCadastro: new Date().toISOString(),
        ativo: true,
      },
    ];
    saveData(data);
  }

  return data;
}

export function saveData(data: AppData) {
  localStorage.setItem(KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("akxe:data-changed"));
}

export function updateData(mutator: (data: AppData) => AppData | void) {
  const current = loadData();
  const next = mutator(current) ?? current;
  saveData(next);
}

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function resetData() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent("akxe:data-changed"));
}
