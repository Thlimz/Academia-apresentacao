import { useEffect, useState } from "react";
import { API_BASE } from "../lib/api";

interface Config {
  whatsapp_professor?: string;
  [key: string]: string | undefined;
}

export function useConfig(): Config {
  const [config, setConfig] = useState<Config>({});

  useEffect(() => {
    fetch(`${API_BASE}/api/config`)
      .then((r) => (r.ok ? r.json() : {}))
      .then(setConfig)
      .catch(() => {});
  }, []);

  return config;
}

export function buildWhatsAppLink(
  phone: string | undefined,
  message: string,
): string {
  if (!phone) return "#";
  const cleaned = phone.replace(/\D/g, "");
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${cleaned}?text=${encoded}`;
}
