import type { Metadata } from "next";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { SectionContainer } from "@/components/ui";
import { ContactPageContent } from "@/features/landing/components/contact-page-content";
import { orbitflowSpacing } from "@/theme/tokens";

export const metadata: Metadata = {
  title: "Contact — OrbitFlow",
  description: "Contact and support information for OrbitFlow.",
};

export default function ContactPage() {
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
        <SectionContainer maxWidth={840}>
          <ContactPageContent />
        </SectionContainer>
      </main>
      <PublicFooter />
    </div>
  );
}
