import type { Metadata } from "next";
import { SetPasswordForm } from "@/features/auth/components/SetPasswordForm";

export const metadata: Metadata = {
  title: "Create Password | OrbitFlow",
  description: "Create a password to complete your OrbitFlow account setup.",
};

export default async function SetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email : undefined;

  return <SetPasswordForm email={email} />;
}
