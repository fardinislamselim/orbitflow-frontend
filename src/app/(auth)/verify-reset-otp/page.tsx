import type { Metadata } from "next";
import { VerifyResetOtpForm } from "@/features/auth/components/VerifyResetOtpForm";

export const metadata: Metadata = {
  title: "Verify Reset OTP | OrbitFlow",
  description:
    "Verify the 6-digit OTP sent to your email to reset your password.",
};

export default async function VerifyResetOtpPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email : undefined;

  return <VerifyResetOtpForm email={email} />;
}
