"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/** False during SSR and the first hydration pass, true once React controls the page. */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
