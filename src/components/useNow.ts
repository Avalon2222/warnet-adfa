"use client";

import { useEffect, useState } from "react";
import { localNow } from "@/lib/time";
import type { LocalNow } from "@/lib/time";

/**
 * Jam lokal tempatnya, diperbarui tiap 30 detik. Bernilai null saat render di server,
 * sehingga bagian yang bergantung pada waktu baru muncul setelah halaman aktif.
 * Parameter `?t=2026-12-26T23:30` (WIB) membekukan jam untuk demo dan tangkapan layar.
 */
export function useNow(): LocalNow | null {
  const [now, setNow] = useState<LocalNow | null>(null);
  useEffect(() => {
    const frozen = new URLSearchParams(window.location.search).get("t");
    if (frozen && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(frozen)) {
      const instant = new Date(`${frozen}:00+07:00`);
      if (!Number.isNaN(instant.getTime())) {
        setNow(localNow(instant));
        return;
      }
    }
    const tick = () => setNow(localNow());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}
