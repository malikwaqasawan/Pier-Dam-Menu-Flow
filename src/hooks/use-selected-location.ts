"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "perdiem:selectedLocationId";

export function useSelectedLocation() {
  const [locationId, setLocationIdState] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setLocationIdState(stored);
    setHydrated(true);
  }, []);

  const setLocationId = useCallback((id: string) => {
    setLocationIdState(id);
    localStorage.setItem(STORAGE_KEY, id);
  }, []);

  return { locationId, setLocationId, hydrated };
}
