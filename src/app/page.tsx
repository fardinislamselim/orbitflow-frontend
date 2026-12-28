import type { Metadata } from "next";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { SectionContainer } from "@/components/ui";
import { BuiltByTeamSection } from "@/features/landing/components/built-by-team-section";
import { CtaSection } from "@/features/landing/components/cta-section";
import { FeaturesSection } from "@/features/landing/components/features-section";
import { HeroSection } from "@/features/landing/components/hero-section";
import { HowItWorksSection } from "@/features/landing/components/how-it-works-section";
import { PricingSection } from "@/features/landing/components/pricing-section";
import { RoleShowcaseSection } from "@/features/landing/components/role-showcase-section.client";
import { TrustedBySection } from "@/features/landing/components/trusted-by-section";
import { orbitflowSpacing } from "@/theme/tokens";

export const metadata: Metadata = {
  title: "OrbitFlow — Multi-Tenant Project Management & Client Collaboration",
  description:
    "Organize internal work, client-visible updates, and deliverable reviews in one workspace.",
};

export default function HomePage() {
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

      <main
        style={{
          flex: 1,
          paddingBlock: orbitflowSpacing.gutterXl,
        }}
      >
        <SectionContainer
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 48,
          }}
        >
          <HeroSection />
          <TrustedBySection />
          <FeaturesSection />
          <HowItWorksSection />
          <RoleShowcaseSection />
          <PricingSection />
          <BuiltByTeamSection />
          <CtaSection />
        </SectionContainer>
      </main>

      <PublicFooter />
    </div>
  );
}
