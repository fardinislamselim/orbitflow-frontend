import { AppCard, StatusBadge } from "@/components/ui";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

export function TrustSecuritySection() {
  return (
    <section id="security" aria-labelledby="client-portal-title">
      <h2
        id="client-portal-title"
        style={{
          textAlign: "center",
          fontSize: orbitflowTypography.scale.headlineLg.fontSize,
          fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
          color: "var(--of-on-surface)",
          marginBottom: orbitflowSpacing.gutterLg,
        }}
      >
        Client portal and role-aware access
      </h2>
      <AppCard padding="lg" className="of-grid-3">
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: orbitflowSpacing.gutterMd,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: orbitflowRadius.sm,
              backgroundColor: "var(--of-surface)",
              border: "1px solid var(--of-border)",
              color: "var(--of-on-surface-secondary)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="9"
                cy="8"
                r="3.5"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M3.5 19C3.5 16.2 6 14.5 9 14.5C12 14.5 14.5 16.2 14.5 19"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle
                cx="16.5"
                cy="9.5"
                r="2.5"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M16.5 14.5C18.8 14.5 20.5 15.9 20.5 18.2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterXs,
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: orbitflowSpacing.gutterSm,
              }}
            >
              <h3
                style={{
                  fontSize: orbitflowTypography.scale.titleMd.fontSize,
                  fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                  color: "var(--of-on-surface)",
                }}
              >
                Role-aware access
              </h3>
              <StatusBadge status="CLIENT" label="CLIENT PORTAL" />
            </div>
            <p
              style={{
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Client roles open a dedicated portal while internal work stays in
              team routes.
            </p>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: orbitflowSpacing.gutterMd,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: orbitflowRadius.sm,
              backgroundColor: "var(--of-surface)",
              border: "1px solid var(--of-border)",
              color: "var(--of-on-surface-secondary)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2.5 12C4.8 7.8 8.2 6 12 6C15.8 6 19.2 7.8 21.5 12C19.2 16.2 15.8 18 12 18C8.2 18 4.8 16.2 2.5 12Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <circle
                cx="12"
                cy="12"
                r="3"
                stroke="currentColor"
                strokeWidth="1.8"
              />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterXs,
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: orbitflowSpacing.gutterSm,
              }}
            >
              <h3
                style={{
                  fontSize: orbitflowTypography.scale.titleMd.fontSize,
                  fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                  color: "var(--of-on-surface)",
                }}
              >
                Choose what clients see
              </h3>
              <StatusBadge status="INTERNAL" />
              <StatusBadge status="CLIENT_VISIBLE" />
            </div>
            <p
              style={{
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Task comments can be marked internal or client-visible before
              sharing an update.
            </p>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: orbitflowSpacing.gutterMd,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: orbitflowRadius.sm,
              backgroundColor: "var(--of-surface)",
              border: "1px solid var(--of-border)",
              color: "var(--of-on-surface-secondary)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 4H15L19 8V20H5V4Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M15 4V8H19M8 14L10.5 16.5L16 11"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterXs,
            }}
          >
            <h3
              style={{
                fontSize: orbitflowTypography.scale.titleMd.fontSize,
                fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                color: "var(--of-on-surface)",
              }}
            >
              Deliverable review
            </h3>
            <p
              style={{
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Client approvers can approve a submitted version or request
              changes with feedback.
            </p>
          </div>
        </div>
      </AppCard>
    </section>
  );
}
