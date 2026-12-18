import { AuthLoadingSkeleton } from "@/features/auth/components/AuthLoadingSkeleton";

export default function VerifyEmailLoading() {
  return <AuthLoadingSkeleton variant="otp" />;
}
