import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account | OrbitFlow",
  description: "Create your OrbitFlow account and start managing teams.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
