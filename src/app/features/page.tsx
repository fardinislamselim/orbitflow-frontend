import type { Metadata } from "next";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { SectionContainer } from "@/components/ui";
import { CollaborationSection } from "@/features/landing/components/collaboration-section";
import { FeatureDetailsSection } from "@/features/landing/components/feature-details-section";
import { FeaturesPageIntro } from "@/features/landing/components/features-page-intro";
import { FeaturesSection } from "@/features/landing/components/features-section";
import { HowItWorksSection } from "@/features/landing/components/how-it-works-section";
import { TrustSecuritySection } from "@/features/landing/components/trust-security-section";
import { orbitflowSpacing } from "@/theme/tokens";

export const metadata: Metadata = {
  title: "Features — OrbitFlow",
  description:
    "Explore OrbitFlow workspaces, projects, tasks, deliverables, collaboration, and client review.",
};

export default function FeaturesPage() {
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
        <SectionContainer
          style={{
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterXl,
          }}
        >
          <FeaturesPageIntro />
          <FeaturesSection />
          <FeatureDetailsSection />
          <HowItWorksSection />
          <CollaborationSection />
          <TrustSecuritySection />
        </SectionContainer>
      </main>
      <PublicFooter />
    </div>
  );
}
