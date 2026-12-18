import { AuthLoadingSkeleton } from "@/features/auth/components/AuthLoadingSkeleton";

export default function VerifyResetOtpLoading() {
  return <AuthLoadingSkeleton variant="otp" />;
}
