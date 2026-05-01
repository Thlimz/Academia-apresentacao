import { useEffect, useState } from "react";
import { loadData } from "./storage";
import type { AppData } from "./types";

export function useData(): AppData {
  const [data, setData] = useState<AppData>(() => loadData());

  useEffect(() => {
    const refresh = () => setData(loadData());
    window.addEventListener("akxe:data-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("akxe:data-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return data;
}
