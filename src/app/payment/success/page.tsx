import type { Metadata } from "next";
import { PaymentCallbackView } from "@/features/payments/components/PaymentCallbackView";

export const metadata: Metadata = {
  title: "Payment Successful | OrbitFlow",
  description: "Your OrbitFlow subscription payment was processed.",
};

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const params = await searchParams;
  const sessionId =
    typeof params.session_id === "string" ? params.session_id : undefined;

  return <PaymentCallbackView variant="success" sessionId={sessionId} />;
}
