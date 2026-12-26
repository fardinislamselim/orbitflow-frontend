import { AppCard } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export function TestimonialsSection() {
  return (
    <section id="testimonials" aria-labelledby="testimonials-title">
      <h2
        id="testimonials-title"
        style={{
          textAlign: "center",
          fontSize: orbitflowTypography.scale.headlineLg.fontSize,
          fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
          color: "var(--of-on-surface)",
          marginBottom: orbitflowSpacing.gutterLg,
        }}
      >
        Customer stories
      </h2>
      <AppCard
        padding="xl"
        style={{
          maxWidth: 672,
          marginInline: "auto",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontSize: orbitflowTypography.scale.bodyMd.fontSize,
            lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
            color: "var(--of-on-surface-secondary)",
          }}
        >
          Customer stories are coming soon. Verified feedback will appear here
          when it is available.
        </p>
      </AppCard>
    </section>
  );
}
