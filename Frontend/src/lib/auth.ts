import { useAuthStore } from "../store/authStore";
import type { Usuario } from "./types";

/** Login só aceita letras e números — sem espaços, acentos ou caracteres especiais */
export const LOGIN_REGEX = /^[A-Za-z0-9]+$/;
export const LOGIN_PATTERN = "[A-Za-z0-9]+";
export const LOGIN_HINT =
  "Apenas letras e números — sem espaços ou caracteres especiais.";

export function isValidLogin(value: string): boolean {
  return LOGIN_REGEX.test(value);
}

export function useAuth(): Usuario | null {
  return useAuthStore((s) => s.user);
}
