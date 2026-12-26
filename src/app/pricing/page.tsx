import type { Metadata } from "next";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { SectionContainer } from "@/components/ui";
import { PricingPageContent } from "@/features/landing/components/pricing-page-content";
import { orbitflowSpacing } from "@/theme/tokens";

export const metadata: Metadata = {
  title: "Pricing — OrbitFlow",
  description:
    "Explore the Free and Pro OrbitFlow plans. Prices and plan limits are pending team confirmation.",
};

export default function PricingPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--of-surface)",
      }}
    >
      <PublicNavbar />
      <main style={{ flex: 1, paddingBlock: orbitflowSpacing.gutterXl }}>
        <SectionContainer>
          <PricingPageContent />
        </SectionContainer>
      </main>
      <PublicFooter />
    </div>
  );
}
