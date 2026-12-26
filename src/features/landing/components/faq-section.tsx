import { AppCard } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

const FAQ_ITEMS = [
  {
    question: "How is work organized in OrbitFlow?",
    answer:
      "An organization contains workspaces. Projects sit inside workspaces, with tasks and deliverables connected to project work.",
  },
  {
    question: "Can a task comment be kept internal?",
    answer:
      "Task comments support INTERNAL and CLIENT_VISIBLE settings. What a person can open also depends on their role and workspace access.",
  },
  {
    question: "How do clients review deliverables?",
    answer:
      "A client approver can approve a submitted version or request changes with feedback in the client portal.",
  },
  {
    question: "Where can team members find updates?",
    answer:
      "Recent updates appear in the notification center, where team members can review and mark them read.",
  },
] as const;

export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-title">
      <h2
        id="faq-title"
        style={{
          textAlign: "center",
          fontSize: orbitflowTypography.scale.headlineLg.fontSize,
          fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
          color: "var(--of-on-surface)",
          marginBottom: orbitflowSpacing.gutterLg,
        }}
      >
        Frequently asked questions
      </h2>
      <div
        style={{
          maxWidth: 768,
          marginInline: "auto",
          display: "flex",
          flexDirection: "column",
          gap: orbitflowSpacing.gutterSm,
        }}
      >
        {FAQ_ITEMS.map((item) => (
          <AppCard key={item.question} padding="md">
            <details>
              <summary
                style={{
                  cursor: "pointer",
                  fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
                  fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
                  color: "var(--of-on-surface)",
                }}
              >
                {item.question}
              </summary>
              <p
                style={{
                  marginTop: orbitflowSpacing.gutterSm,
                  fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                  lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                  color: "var(--of-on-surface-secondary)",
                }}
              >
                {item.answer}
              </p>
            </details>
          </AppCard>
        ))}
      </div>
    </section>
  );
}
