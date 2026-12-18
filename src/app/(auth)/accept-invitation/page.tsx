import type { Metadata } from "next";
import { AcceptInvitationForm } from "@/features/auth/components/AcceptInvitationForm";

export const metadata: Metadata = {
  title: "Accept Invitation | OrbitFlow",
  description: "Accept an invitation to join an OrbitFlow organization.",
};

export default async function AcceptInvitationPage({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string | string[];
    email?: string | string[];
    org?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : undefined;
  const email = typeof params.email === "string" ? params.email : undefined;
  const organizationName =
    typeof params.org === "string" ? params.org : undefined;

  return (
    <AcceptInvitationForm
      token={token}
      email={email}
      organizationName={organizationName}
    />
  );
}
