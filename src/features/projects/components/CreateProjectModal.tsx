"use client";

import { useForm } from "@tanstack/react-form";
import { Alert, App, Flex, Input, Modal, Select, Typography } from "antd";
import { useEffect, useState } from "react";
import { AppButton } from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { orbitflowSpacing } from "@/theme/tokens";
import { useCreateProjectMutation } from "../hooks/use-projects";
import { createProjectSchema } from "../schemas/projects.schema";
import {
  PROJECT_STATUSES,
  type ProjectStatus,
  type ProjectWorkspaceOption,
} from "../types/projects.types";

const { Text } = Typography;
const { TextArea } = Input;

interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
  workspaces: ProjectWorkspaceOption[];
  defaultWorkspaceId?: string;
  onCreated?: (projectId: string) => void;
}

function getFirstError(errors: unknown[]): string | null {
  if (!errors.length) return null;
  const first = errors[0];
  if (typeof first === "string") return first;
  if (
    typeof first === "object" &&
    first !== null &&
    "message" in first &&
    typeof (first as { message?: unknown }).message === "string"
  ) {
    return (first as { message: string }).message;
  }
  return "Invalid value";
}

const STATUS_OPTIONS: Array<{ label: string; value: ProjectStatus }> =
  PROJECT_STATUSES.map((status) => ({
    label: status.replace(/_/g, " "),
    value: status,
  }));

export function CreateProjectModal({
  open,
  onClose,
  workspaces,
  defaultWorkspaceId,
  onCreated,
}: CreateProjectModalProps) {
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const createMutation = useCreateProjectMutation();

  const initialWorkspaceId = defaultWorkspaceId || workspaces[0]?.id || "";

  const form = useForm({
    defaultValues: {
      workspaceId: initialWorkspaceId,
      name: "",
      description: "",
      status: "PLANNING" as ProjectStatus,
      startDate: "",
      dueDate: "",
    },
    validators: {
      onSubmit: ({ value }) => {
        const parsed = createProjectSchema.safeParse(value);
        if (!parsed.success) {
          return parsed.error.issues[0]?.message ?? "Validation failed";
        }
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        const parsed = createProjectSchema.parse(value);
        const res = await createMutation.mutateAsync({
          workspaceId: parsed.workspaceId,
          name: parsed.name,
          description: parsed.description || undefined,
          status: parsed.status,
          startDate: parsed.startDate || undefined,
          dueDate: parsed.dueDate || undefined,
        });
        message.success("Project created successfully");
        form.reset();
        onClose();
        if (res.data?.id) {
          onCreated?.(res.data.id);
        }
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  useEffect(() => {
    if (open) {
      setServerError(null);
      form.setFieldValue(
        "workspaceId",
        defaultWorkspaceId || workspaces[0]?.id || "",
      );
    }
  }, [open, defaultWorkspaceId, workspaces, form]);

  const handleClose = () => {
    setServerError(null);
    form.reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      title="Create Project"
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
        noValidate
      >
        <Flex
          vertical
          gap={orbitflowSpacing.gutterMd}
          style={{ marginTop: 12 }}
        >
          {serverError ? (
            <Alert
              type="error"
              showIcon
              title={serverError}
              closable
              onClose={() => setServerError(null)}
            />
          ) : null}

          <form.Field
            name="workspaceId"
            validators={{
              onChange: ({ value }) => {
                const res =
                  createProjectSchema.shape.workspaceId.safeParse(value);
                return res.success
                  ? undefined
                  : (res.error.issues[0]?.message ?? "Workspace is required");
              },
            }}
          >
            {(field) => {
              const err = getFirstError(field.state.meta.errors);
              return (
                <div>
                  <Text strong style={{ display: "block", marginBottom: 6 }}>
                    Workspace
                  </Text>
                  <Select
                    style={{ width: "100%" }}
                    size="large"
                    placeholder="Select a workspace"
                    value={field.state.value || undefined}
                    onChange={(val) => field.handleChange(val)}
                    status={err ? "error" : undefined}
                    options={workspaces.map((ws) => ({
                      label: `${ws.name} (${ws.type})`,
                      value: ws.id,
                    }))}
                  />
                  {err ? (
                    <Text type="danger" style={{ fontSize: 12 }}>
                      {err}
                    </Text>
                  ) : null}
                </div>
              );
            }}
          </form.Field>

          <form.Field
            name="name"
            validators={{
              onChange: ({ value }) => {
                const res = createProjectSchema.shape.name.safeParse(value);
                return res.success
                  ? undefined
                  : (res.error.issues[0]?.message ?? "Invalid project name");
              },
            }}
          >
            {(field) => {
              const err = getFirstError(field.state.meta.errors);
              return (
                <div>
                  <Text strong style={{ display: "block", marginBottom: 6 }}>
                    Project Name
                  </Text>
                  <Input
                    size="large"
                    placeholder="e.g. Website Redesign Q4"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    status={err ? "error" : undefined}
                  />
                  {err ? (
                    <Text type="danger" style={{ fontSize: 12 }}>
                      {err}
                    </Text>
                  ) : null}
                </div>
              );
            }}
          </form.Field>

          <form.Field name="description">
            {(field) => (
              <div>
                <Text strong style={{ display: "block", marginBottom: 6 }}>
                  Description (optional)
                </Text>
                <TextArea
                  rows={3}
                  placeholder="Outline the scope, deliverables, and goals..."
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                />
              </div>
            )}
          </form.Field>

          <form.Field name="status">
            {(field) => (
              <div>
                <Text strong style={{ display: "block", marginBottom: 6 }}>
                  Initial Status
                </Text>
                <Select
                  style={{ width: "100%" }}
                  size="large"
                  value={field.state.value}
                  onChange={(val) => field.handleChange(val)}
                  options={STATUS_OPTIONS}
                />
              </div>
            )}
          </form.Field>

          <Flex gap={orbitflowSpacing.gutterSm}>
            <form.Field name="startDate">
              {(field) => (
                <div style={{ flex: 1 }}>
                  <Text strong style={{ display: "block", marginBottom: 6 }}>
                    Start Date
                  </Text>
                  <Input
                    type="date"
                    size="large"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </div>
              )}
            </form.Field>

            <form.Field name="dueDate">
              {(field) => (
                <div style={{ flex: 1 }}>
                  <Text strong style={{ display: "block", marginBottom: 6 }}>
                    Due Date
                  </Text>
                  <Input
                    type="date"
                    size="large"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </div>
              )}
            </form.Field>
          </Flex>

          <form.Subscribe
            selector={(state) => [state.errors, state.isSubmitting] as const}
          >
            {([formErrors, isSubmitting]) => {
              const formErr = getFirstError(formErrors);
              return (
                <Flex vertical gap={orbitflowSpacing.gutterSm}>
                  {formErr ? (
                    <Text type="danger" style={{ fontSize: 12 }}>
                      {formErr}
                    </Text>
                  ) : null}
                  <Flex justify="end" gap={orbitflowSpacing.gutterSm}>
                    <AppButton
                      variant="secondary"
                      onClick={handleClose}
                      disabled={isSubmitting || createMutation.isPending}
                    >
                      Cancel
                    </AppButton>
                    <AppButton
                      type="primary"
                      htmlType="submit"
                      loading={isSubmitting || createMutation.isPending}
                      disabled={workspaces.length === 0}
                    >
                      Create Project
                    </AppButton>
                  </Flex>
                </Flex>
              );
            }}
          </form.Subscribe>
        </Flex>
      </form>
    </Modal>
  );
}
