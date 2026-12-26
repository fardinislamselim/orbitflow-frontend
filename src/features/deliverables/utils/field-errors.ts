import { parseApiError } from "@/lib/api/client";
import type { ApiErrorPayload } from "@/types/api";

type BackendValidationDetail = {
  field?: string;
  issue?: string;
  message?: string;
};

type BackendErrorPayload = ApiErrorPayload & {
  error?: ApiErrorPayload["error"] & {
    details?: BackendValidationDetail[];
  };
};

// Backend validation errors arrive as error.details: [{ field, issue }].
// Map them to per-field messages so the form can highlight the wrong input.
export function parseFormErrors(error: unknown): {
  fieldErrors: Record<string, string>;
  generalError: string | null;
} {
  const parsed = parseApiError(error);
  const payload = parsed.payload as BackendErrorPayload | undefined;
  const details = payload?.error?.details ?? [];
  const errors = payload?.errors ?? [];
  const fieldErrors: Record<string, string> = {};

  for (const detail of [...details, ...errors]) {
    const message = "issue" in detail ? detail.issue : detail.message;
    // Backend Zod paths look like "body.title" or "params.deliverableId".
    const field = detail.field?.replace(/^(body|params|query)\./, "");
    if (field && message) {
      fieldErrors[field] = message;
    }
  }

  const generalError =
    Object.keys(fieldErrors).length > 0 ? null : parsed.message;

  return { fieldErrors, generalError };
}
