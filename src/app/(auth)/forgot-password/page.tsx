import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password | OrbitFlow",
  description: "Request a password reset OTP for your OrbitFlow account.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
