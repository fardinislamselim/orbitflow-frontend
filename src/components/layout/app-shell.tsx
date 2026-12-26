"use client";

import type { ReactNode } from "react";
import { OrbitSocketProvider } from "@/components/providers/orbit-socket-provider.client";
import {
  selectMobileSidebarOpen,
  setMobileSidebarOpen,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import { orbitflowSpacing } from "@/theme/tokens";
import { AppHeader } from "./app-header.client";
import { AppSidebar } from "./app-sidebar.client";

export interface AppShellProps {
  children: ReactNode;
  breadcrumbLabel?: string;
}

export function AppShell({ children, breadcrumbLabel }: AppShellProps) {
  const dispatch = useAppDispatch();
  const mobileOpen = useAppSelector(selectMobileSidebarOpen);

  return (
    <div
      style={{
        height: "100vh",
        overflow: "hidden",
        display: "flex",
        backgroundColor: "var(--of-surface)",
      }}
    >
      <OrbitSocketProvider />

      <AppSidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => dispatch(setMobileSidebarOpen(false))}
      />

      <div
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <AppHeader
          breadcrumbLabel={breadcrumbLabel}
          onOpenMobileMenu={() => dispatch(setMobileSidebarOpen(true))}
        />
        <main
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            padding: orbitflowSpacing.pageMargin,
          }}
        >
          <div
            style={{
              maxWidth: 1280,
              marginInline: "auto",
            }}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
