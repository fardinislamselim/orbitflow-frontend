"use client";

import { useForm } from "@tanstack/react-form";
import { Alert, App, Flex, Input, Modal, Typography } from "antd";
import { useState } from "react";
import { AppButton } from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import { useCreateWorkspaceMutation } from "../hooks/use-workspaces";
import {
  type WorkspaceFormValues,
  workspaceFormSchema,
} from "../schemas/workspaces.schema";
import type { WorkspaceType } from "../types/workspaces.types";

const { Text } = Typography;

interface CreateWorkspaceModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateWorkspaceModal({
  open,
  onClose,
}: CreateWorkspaceModalProps) {
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const createMutation = useCreateWorkspaceMutation();

  const defaultValues: WorkspaceFormValues = {
    name: "",
    description: "",
    type: "INTERNAL",
    monthlyRetainerHours: "40",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: workspaceFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        if (value.type === "CLIENT") {
          await createMutation.mutateAsync({
            name: value.name.trim(),
            type: "CLIENT",
            description: value.description.trim() || null,
            monthlyRetainerHours: Number(value.monthlyRetainerHours),
          });
        } else {
          await createMutation.mutateAsync({
            name: value.name.trim(),
            type: "INTERNAL",
            description: value.description.trim() || null,
          });
        }
        message.success("Workspace created successfully");
        form.reset();
        onClose();
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title="Create Workspace"
      footer={null}
      centered
      destroyOnHidden
    >
      <Text
        style={{
          display: "block",
          marginBottom: orbitflowSpacing.gutterMd,
          color: "var(--of-on-surface-muted)",
        }}
      >
        Set up an internal team space or a client-facing portal.
      </Text>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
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

          <form.Field name="name">
            {(field) => (
              <Flex vertical gap={4}>
                <label
                  htmlFor="ws-name"
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "var(--of-on-surface)",
                  }}
                >
                  Workspace Name
                </label>
                <Input
                  id="ws-name"
                  size="large"
                  placeholder="e.g., Horizon Retail Portal"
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

          <form.Field name="description">
            {(field) => (
              <Flex vertical gap={4}>
                <label
                  htmlFor="ws-desc"
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "var(--of-on-surface)",
                  }}
                >
                  Description
                </label>
                <Input.TextArea
                  id="ws-desc"
                  rows={2}
                  placeholder="Brief summary of this workspace's scope..."
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
              </Flex>
            )}
          </form.Field>

          <form.Field name="type">
            {(field) => (
              <Flex vertical gap={4}>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "var(--of-on-surface)",
                  }}
                >
                  Workspace Type
                </span>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                    gap: orbitflowSpacing.gutterSm,
                  }}
                >
                  {(["INTERNAL", "CLIENT"] as const).map((wsType) => {
                    const isSelected = field.state.value === wsType;
                    return (
                      <button
                        key={wsType}
                        type="button"
                        onClick={() => field.handleChange(wsType as WorkspaceType)}
                        style={{
                          height: 40,
                          borderRadius: orbitflowRadius.sm,
                          cursor: "pointer",
                          fontSize: 12,
                          fontWeight: 600,
                          border: isSelected
                            ? "1px solid var(--of-primary)"
                            : "1px solid var(--of-border)",
                          backgroundColor: isSelected
                            ? wsType === "CLIENT"
                              ? "var(--of-client-bg)"
                              : "var(--of-internal-bg)"
                            : "var(--of-surface-card)",
                          color: isSelected
                            ? wsType === "CLIENT"
                              ? "var(--of-client-fg)"
                              : "var(--of-internal-fg)"
                            : "var(--of-on-surface-secondary)",
                        }}
                      >
                        {wsType}
                      </button>
                    );
                  })}
                </div>
              </Flex>
            )}
          </form.Field>

          <form.Subscribe selector={(state) => state.values.type}>
            {(selectedType) =>
              selectedType === "CLIENT" ? (
                <form.Field name="monthlyRetainerHours">
                  {(field) => (
                    <Flex vertical gap={4}>
                      <label
                        htmlFor="ws-retainer"
                        style={{
                          fontSize: 14,
                          fontWeight: 500,
                          color: "var(--of-on-surface)",
                        }}
                      >
                        Monthly Retainer Hours
                      </label>
                      <Input
                        id="ws-retainer"
                        type="number"
                        min={1}
                        size="large"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        status={
                          field.state.meta.errors.length > 0
                            ? "error"
                            : undefined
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
              ) : null
            }
          </form.Subscribe>

          <Flex
            justify="end"
            gap={orbitflowSpacing.gutterSm}
            style={{
              paddingTop: orbitflowSpacing.gutterSm,
              borderTop: "1px solid var(--of-border-subtle)",
            }}
          >
            <AppButton variant="secondary" onClick={onClose}>
              Cancel
            </AppButton>
            <form.Subscribe selector={(s) => [s.isSubmitting] as const}>
              {([isSubmitting]) => (
                <AppButton
                  variant="primary"
                  htmlType="submit"
                  loading={isSubmitting || createMutation.isPending}
                >
                  Create Workspace
                </AppButton>
              )}
            </form.Subscribe>
          </Flex>
        </Flex>
      </form>
    </Modal>
  );
}
