"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "perdiem:selectedLocationId";

export function useSelectedLocation() {
  const [locationId, setLocationIdState] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    // Hydration from localStorage on mount — intentional one-time read
    if (stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- persist restore on mount
      setLocationIdState(stored);
    }
    setHydrated(true);
  }, []);

  const setLocationId = useCallback((id: string) => {
    setLocationIdState(id);
    localStorage.setItem(STORAGE_KEY, id);
  }, []);

  return { locationId, setLocationId, hydrated };
}
