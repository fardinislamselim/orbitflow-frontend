"use client";

import { useForm } from "@tanstack/react-form";
import { Alert, App, Flex, Input, Modal, Typography } from "antd";
import { useState } from "react";
import { AppButton, ConfirmModal } from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { orbitflowSpacing } from "@/theme/tokens";
import { useReviewDeliverableMutation } from "../hooks/use-deliverables";
import {
  type RequestChangesFormValues,
  requestChangesSchema,
} from "../schemas/deliverables.schema";

const { Text } = Typography;

interface DeliverableReviewModalsProps {
  deliverableId: string;
  deliverableTitle: string;
  versionId?: string;
  versionNumber: number;
  approveOpen: boolean;
  changesOpen: boolean;
  onCloseApprove: () => void;
  onCloseChanges: () => void;
}

export function DeliverableReviewModals({
  deliverableId,
  deliverableTitle,
  versionId,
  versionNumber,
  approveOpen,
  changesOpen,
  onCloseApprove,
  onCloseChanges,
}: DeliverableReviewModalsProps) {
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const reviewMutation = useReviewDeliverableMutation(deliverableId);

  const defaultValues: RequestChangesFormValues = {
    feedback: "",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: requestChangesSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        await reviewMutation.mutateAsync({
          versionId,
          status: "CHANGES_REQUESTED",
          feedback: value.feedback.trim(),
        });
        message.success("Change request submitted");
        form.reset();
        onCloseChanges();
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  const handleConfirmApprove = async () => {
    try {
      await reviewMutation.mutateAsync({
        versionId,
        status: "APPROVED",
      });
      message.success(`"${deliverableTitle}" v${versionNumber} approved`);
      onCloseApprove();
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  return (
    <>
      <ConfirmModal
        open={approveOpen}
        title={`Approve Deliverable v${versionNumber}?`}
        description={`Approving "${deliverableTitle}" will lock version v${versionNumber} permanently.`}
        confirmLabel="Confirm Approval"
        loading={reviewMutation.isPending}
        onConfirm={() => void handleConfirmApprove()}
        onCancel={onCloseApprove}
      />

      <Modal
        open={changesOpen}
        onCancel={onCloseChanges}
        title={`Request Changes for v${versionNumber}`}
        footer={null}
        centered
        destroyOnHidden
      >
        <Text
          style={{
            display: "block",
            marginBottom: orbitflowSpacing.gutterMd,
            color: "var(--of-on-surface-secondary)",
          }}
        >
          Your feedback will be recorded and this version will be locked.
        </Text>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void form.handleSubmit();
          }}
          noValidate
        >
          <Flex vertical gap={orbitflowSpacing.gutterMd}>
            {serverError && (
              <Alert
                type="error"
                showIcon
                title={serverError}
                closable
                onClose={() => setServerError(null)}
              />
            )}

            <form.Field name="feedback">
              {(field) => (
                <Flex vertical gap={4}>
                  <label
                    htmlFor="req-changes-feedback"
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    Feedback <span style={{ color: "var(--of-error-fg)" }}>*</span>
                  </label>
                  <Input.TextArea
                    id="req-changes-feedback"
                    rows={3}
                    placeholder="Describe the exact changes needed..."
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    status={
                      field.state.meta.errors.length > 0 ? "error" : undefined
                    }
                  />
                  {field.state.meta.errors[0] && (
                    <Text type="danger" style={{ fontSize: 12 }}>
                      {String(field.state.meta.errors[0]?.message ?? field.state.meta.errors[0])}
                    </Text>
                  )}
                </Flex>
              )}
            </form.Field>

            <Flex
              justify="end"
              gap={orbitflowSpacing.gutterSm}
              style={{
                paddingTop: orbitflowSpacing.gutterSm,
                borderTop: "1px solid var(--of-border-subtle)",
              }}
            >
              <AppButton variant="secondary" onClick={onCloseChanges}>
                Cancel
              </AppButton>
              <form.Subscribe selector={(s) => [s.isSubmitting] as const}>
                {([isSubmitting]) => (
                  <AppButton
                    variant="primary"
                    htmlType="submit"
                    loading={isSubmitting || reviewMutation.isPending}
                  >
                    Submit Feedback
                  </AppButton>
                )}
              </form.Subscribe>
            </Flex>
          </Flex>
        </form>
      </Modal>
    </>
  );
}
