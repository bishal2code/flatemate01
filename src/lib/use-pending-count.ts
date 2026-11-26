"use client";

import { useEffect, useState } from "react";
import { useUser } from "@/components/providers/user-provider";
import { REQUESTS_CHANGED_EVENT } from "@/lib/constants";
import { fetchPendingIncomingCount } from "@/lib/data";

export function usePendingCount(): number {
  const { currentUser } = useUser();
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!currentUser) {
        setCount(0);
        return;
      }

      try {
        const next = await fetchPendingIncomingCount(currentUser.id);
        if (!cancelled) setCount(next);
      } catch {
        if (!cancelled) setCount(0);
      }
    }

    load();

    function handleChange() {
      load();
    }

    window.addEventListener(REQUESTS_CHANGED_EVENT, handleChange);
    return () => {
      cancelled = true;
      window.removeEventListener(REQUESTS_CHANGED_EVENT, handleChange);
    };
  }, [currentUser]);

  return count;
}
