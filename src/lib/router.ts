import { useEffect, useState } from "react";
export function currentPath(): string { const h = window.location.hash.replace(/^#/, ""); return h || "/"; }
export function useRoute(): string {
  const [p, setP] = useState(currentPath());
  useEffect(() => { const f = () => setP(currentPath()); window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, []);
  return p;
}
export function go(path: string) { if (currentPath() !== path) window.location.hash = path; window.scrollTo({ top: 0 }); }
