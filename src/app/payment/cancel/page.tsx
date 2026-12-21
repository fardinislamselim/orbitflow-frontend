import type { Metadata } from "next";
import { PaymentCallbackView } from "@/features/payments/components/PaymentCallbackView";

export const metadata: Metadata = {
  title: "Checkout Canceled | OrbitFlow",
  description: "Your OrbitFlow checkout session was canceled.",
};

export default function PaymentCancelPage() {
  return <PaymentCallbackView variant="cancel" />;
}
