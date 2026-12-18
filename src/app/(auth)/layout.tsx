import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <main style={{ minHeight: "100vh", width: "100%" }}>{children}</main>;
}
