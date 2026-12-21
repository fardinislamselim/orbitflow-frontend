import type { Metadata } from "next";
import { PaymentCallbackView } from "@/features/payments/components/PaymentCallbackView";

export const metadata: Metadata = {
  title: "Payment Failed | OrbitFlow",
  description: "Your OrbitFlow payment could not be completed.",
};

export default async function PaymentFailPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const params = await searchParams;
  const sessionId =
    typeof params.session_id === "string" ? params.session_id : undefined;

  return <PaymentCallbackView variant="fail" sessionId={sessionId} />;
}
