"use client";

import { useSyncExternalStore } from "react";
import { getStoredOrgId } from "@/features/organizations/api/organizations.api";

const subscribe = () => () => {};
const getServerSnapshot = () => null;

/**
 * Organization id saved in the browser. The server cannot read it, so the first
 * render gets null on both sides and the HTML matches.
 */
export function useStoredOrgId(): string | null {
  return useSyncExternalStore(subscribe, getStoredOrgId, getServerSnapshot);
}
