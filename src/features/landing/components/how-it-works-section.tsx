import { AppCard } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export function HowItWorksSection() {
  return (
    <section aria-labelledby="how-it-works-title">
      <h2
        id="how-it-works-title"
        style={{
          textAlign: "center",
          fontSize: orbitflowTypography.scale.headlineLg.fontSize,
          color: "var(--of-on-surface)",
          marginBottom: orbitflowSpacing.gutterLg,
        }}
      >
        How OrbitFlow Works
      </h2>

      <div className="of-grid-2">
        {[
          {
            step: "01",
            title: "Create Organization",
            description: "Set up your organization and workspace.",
          },
          {
            step: "02",
            title: "Invite Your Team",
            description: "Add team members and clients.",
          },
          {
            step: "03",
            title: "Manage Projects",
            description: "Organize tasks and track progress.",
          },
          {
            step: "04",
            title: "Get Client Approval",
            description: "Share deliverables and collect feedback.",
          },
        ].map((item) => (
          <AppCard key={item.step} padding="lg">
            <span
              style={{
                color: "var(--of-primary)",
                fontWeight: 600,
              }}
            >
              STEP {item.step}
            </span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </AppCard>
        ))}
      </div>
    </section>
  );
}
