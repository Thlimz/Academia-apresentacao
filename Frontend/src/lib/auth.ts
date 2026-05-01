import { useEffect, useState } from "react";
import { loadData } from "./storage";
import type { Usuario } from "./types";

const SESSION_KEY = "akxe-crm:session";

/** Login só aceita letras e números — sem espaços, acentos ou caracteres especiais */
export const LOGIN_REGEX = /^[A-Za-z0-9]+$/;
export const LOGIN_PATTERN = "[A-Za-z0-9]+";
export const LOGIN_HINT =
  "Apenas letras e números — sem espaços ou caracteres especiais.";

export function isValidLogin(value: string): boolean {
  return LOGIN_REGEX.test(value);
}

interface Session {
  userId: string;
  loggedAt: string;
}

export function getCurrentUser(): Usuario | null {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as Session;
    const data = loadData();
    const user = data.usuarios.find((u) => u.id === session.userId);
    if (!user || !user.ativo) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return user;
  } catch {
    return null;
  }
}

export function login(loginInput: string, senhaInput: string): Usuario | null {
  const data = loadData();
  const user = data.usuarios.find(
    (u) =>
      u.login.trim().toLowerCase() === loginInput.trim().toLowerCase() &&
      u.senha === senhaInput &&
      u.ativo,
  );
  if (!user) return null;
  const session: Session = {
    userId: user.id,
    loggedAt: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new CustomEvent("akxe:auth-changed"));
  return user;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new CustomEvent("akxe:auth-changed"));
}

export function useAuth(): Usuario | null {
  const [user, setUser] = useState<Usuario | null>(() => getCurrentUser());

  useEffect(() => {
    const refresh = () => setUser(getCurrentUser());
    window.addEventListener("akxe:auth-changed", refresh);
    window.addEventListener("akxe:data-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("akxe:auth-changed", refresh);
      window.removeEventListener("akxe:data-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return user;
}
