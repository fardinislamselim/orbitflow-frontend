import type { Metadata } from "next";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { SectionContainer } from "@/components/ui";
import { CollaborationSection } from "@/features/landing/components/collaboration-section";
import { CtaSection } from "@/features/landing/components/cta-section";
import { FaqSection } from "@/features/landing/components/faq-section";
import { FeaturesSection } from "@/features/landing/components/features-section";
import { HeroSection } from "@/features/landing/components/hero-section";
import { HowItWorksSection } from "@/features/landing/components/how-it-works-section";
import { PricingSection } from "@/features/landing/components/pricing-section";
import { ProblemSolutionSection } from "@/features/landing/components/problem-solution-section";
import { TestimonialsSection } from "@/features/landing/components/testimonials-section";
import { TrustSecuritySection } from "@/features/landing/components/trust-security-section";
import { TrustedBySection } from "@/features/landing/components/trusted-by-section";
import { orbitflowSpacing } from "@/theme/tokens";

export const metadata: Metadata = {
  title: "OrbitFlow — Multi-Tenant Project Management & Client Collaboration",
  description:
    "Separate internal sprints from client-visible deliverables with structured approvals, 6-tier RBAC, and zero context switching.",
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
            gap: orbitflowSpacing.gutterXl,
          }}
        >
          <HeroSection />

          <TrustedBySection />

          <ProblemSolutionSection />

          <FeaturesSection />
          <HowItWorksSection />
          <CollaborationSection />
          <TrustSecuritySection />
          <PricingSection />
          <TestimonialsSection />
          <FaqSection />

          <CtaSection />
        </SectionContainer>
      </main>

      <PublicFooter />
    </div>
  );
}
