"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/** A top bar that appears as soon as any in-app link is tapped. */
export default function NavProgress() {
  const pathname = usePathname(); const search = useSearchParams();
  const [busy, setBusy] = useState(false);
  useEffect(() => setBusy(false), [pathname, search]);
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== location.origin) return;
      if (a.pathname !== location.pathname || a.search !== location.search) setBusy(true);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);
  return busy ? <div className="nav-progress" role="status" aria-label="Loading page" /> : null;
}
