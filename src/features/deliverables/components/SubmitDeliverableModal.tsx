"use client";

import { UploadOutlined } from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import { Alert, App, Flex, Input, Modal, Select, Typography, Upload } from "antd";
import type { RcFile } from "antd/es/upload";
import { useState } from "react";
import { AppButton } from "@/components/ui";
import { orbitflowSpacing } from "@/theme/tokens";
import {
  useDeliverableProjectsQuery,
  useSubmitDeliverableMutation,
} from "../hooks/use-deliverables";
import {
  type SubmitDeliverableFormValues,
  submitDeliverableSchema,
} from "../schemas/deliverables.schema";
import { parseFormErrors } from "../utils/field-errors";

const { Text } = Typography;

interface SubmitDeliverableModalProps {
  open: boolean;
  onClose: () => void;
  defaultProjectId?: string;
}

export function SubmitDeliverableModal({
  open,
  onClose,
  defaultProjectId,
}: SubmitDeliverableModalProps) {
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [projectSearch, setProjectSearch] = useState("");
  const [projectPage, setProjectPage] = useState(1);

  const projectsQuery = useDeliverableProjectsQuery(
    { searchTerm: projectSearch || undefined, page: projectPage, limit: 50 },
    open,
  );
  const submitMutation = useSubmitDeliverableMutation();

  const projects = projectsQuery.data?.data ?? [];
  const projectMeta = projectsQuery.data?.meta;

  const defaultValues: SubmitDeliverableFormValues = {
    projectId: defaultProjectId ?? "",
    title: "",
    description: "",
    changeNote: "",
    fileUrl: "",
    fileName: "",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: submitDeliverableSchema,
    },
    onSubmit: async ({ value }) => {
      setFieldErrors({});
      if (!selectedFile && (!value.fileUrl.trim() || !value.fileName.trim())) {
        setFieldErrors({
          fileUrl: "Attach a file or provide both File URL and File Name.",
          fileName: "Attach a file or provide both File URL and File Name.",
        });
        return;
      }

      setServerError(null);
      try {
        if (selectedFile) {
          const formData = new FormData();
          formData.append("projectId", value.projectId);
          formData.append("title", value.title.trim());
          if (value.description.trim()) {
            formData.append("description", value.description.trim());
          }
          if (value.changeNote.trim()) {
            formData.append("changeNote", value.changeNote.trim());
          }
          formData.append("file", selectedFile);
          await submitMutation.mutateAsync(formData);
        } else {
          await submitMutation.mutateAsync({
            projectId: value.projectId,
            title: value.title.trim(),
            ...(value.description.trim() && {
              description: value.description.trim(),
            }),
            ...(value.changeNote.trim() && {
              changeNote: value.changeNote.trim(),
            }),
            fileUrl: value.fileUrl.trim(),
            fileName: value.fileName.trim(),
          });
        }

        message.success("Deliverable submitted successfully");
        setSelectedFile(null);
        setFieldErrors({});
        form.reset();
        onClose();
      } catch (error) {
        const { fieldErrors: nextFieldErrors, generalError } =
          parseFormErrors(error);
        setFieldErrors(nextFieldErrors);
        setServerError(generalError);
      }
    },
  });

  const clearFieldError = (name: string) => {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const getFieldError = (name: string, errors?: unknown[]): string | null => {
    const clientMessage = errors?.[0]
      ? String(
          (errors[0] as { message?: string })?.message ?? errors[0],
        )
      : null;
    return clientMessage ?? fieldErrors[name] ?? null;
  };

  const handleClose = () => {
    setSelectedFile(null);
    setServerError(null);
    setFieldErrors({});
    form.reset();
    onClose();
  };

  const handleBeforeUpload = (file: RcFile) => {
    setSelectedFile(file);
    return false;
  };

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      title="Submit Deliverable"
      footer={null}
      centered
      destroyOnHidden
      width={560}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void form.handleSubmit();
        }}
        noValidate
      >
        <Flex
          vertical
          gap={orbitflowSpacing.gutterMd}
          style={{ marginTop: orbitflowSpacing.gutterSm }}
        >
          {serverError && (
            <Alert
              type="error"
              showIcon
              title={serverError}
              closable
              onClose={() => setServerError(null)}
            />
          )}

          <form.Field name="projectId">
            {(field) => (
              <Flex vertical gap={4}>
                <label
                  htmlFor="deliv-project"
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "var(--of-on-surface)",
                  }}
                >
                  Project
                </label>
                <Select
                  id="deliv-project"
                  size="large"
                  showSearch
                  filterOption={false}
                  placeholder="Search or select project..."
                  loading={projectsQuery.isLoading || projectsQuery.isFetching}
                  value={field.state.value || undefined}
                  onSearch={(val) => {
                    setProjectPage(1);
                    setProjectSearch(val);
                  }}
                  options={projects.map((p) => ({
                    label: p.name,
                    value: p.id,
                  }))}
                  status={getFieldError("projectId", field.state.meta.errors) ? "error" : undefined}
                  onChange={(val) => {
                    clearFieldError("projectId");
                    field.handleChange(val);
                  }}
                />
                {projectMeta && projectMeta.total > projectMeta.limit ? (
                  <Flex justify="space-between" align="center" style={{ marginTop: 4 }}>
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      Page {projectMeta.page} of{" "}
                      {Math.max(1, Math.ceil(projectMeta.total / projectMeta.limit))} (
                      {projectMeta.total} projects)
                    </Text>
                    <Flex gap={6}>
                      <AppButton
                        size="small"
                        variant="secondary"
                        disabled={projectPage <= 1}
                        onClick={() => setProjectPage((p) => Math.max(1, p - 1))}
                      >
                        Prev
                      </AppButton>
                      <AppButton
                        size="small"
                        variant="secondary"
                        disabled={
                          projectPage >=
                          Math.max(
                            1,
                            Math.ceil(projectMeta.total / projectMeta.limit),
                          )
                        }
                        onClick={() => setProjectPage((p) => p + 1)}
                      >
                        Next
                      </AppButton>
                    </Flex>
                  </Flex>
                ) : null}
                {getFieldError("projectId", field.state.meta.errors) && (
                  <Text type="danger" style={{ fontSize: 12 }}>
                    {getFieldError("projectId", field.state.meta.errors)}
                  </Text>
                )}
              </Flex>
            )}
          </form.Field>

          <form.Field name="title">
            {(field) => (
              <Flex vertical gap={4}>
                <label
                  htmlFor="deliv-title"
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "var(--of-on-surface)",
                  }}
                >
                  Deliverable Title
                </label>
                <Input
                  id="deliv-title"
                  size="large"
                  placeholder="Checkout UI Prototype"
                  status={getFieldError("title", field.state.meta.errors) ? "error" : undefined}
                  value={field.state.value}
                  onChange={(e) => {
                    clearFieldError("title");
                    field.handleChange(e.target.value);
                  }}
                  onBlur={field.handleBlur}
                />
                {getFieldError("title", field.state.meta.errors) && (
                  <Text type="danger" style={{ fontSize: 12 }}>
                    {getFieldError("title", field.state.meta.errors)}
                  </Text>
                )}
              </Flex>
            )}
          </form.Field>

          <form.Field name="description">
            {(field) => (
              <Flex vertical gap={4}>
                <label
                  htmlFor="deliv-desc"
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "var(--of-on-surface)",
                  }}
                >
                  Description
                </label>
                <Input.TextArea
                  id="deliv-desc"
                  rows={2}
                  placeholder="Summary of deliverable scope..."
                  status={getFieldError("description", field.state.meta.errors) ? "error" : undefined}
                  value={field.state.value}
                  onChange={(e) => {
                    clearFieldError("description");
                    field.handleChange(e.target.value);
                  }}
                />
                {getFieldError("description", field.state.meta.errors) && (
                  <Text type="danger" style={{ fontSize: 12 }}>
                    {getFieldError("description", field.state.meta.errors)}
                  </Text>
                )}
              </Flex>
            )}
          </form.Field>

          <form.Field name="changeNote">
            {(field) => (
              <Flex vertical gap={4}>
                <label
                  htmlFor="deliv-note"
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "var(--of-on-surface)",
                  }}
                >
                  Submission Notes (v1)
                </label>
                <Input
                  id="deliv-note"
                  placeholder="Initial draft ready for client review..."
                  status={getFieldError("changeNote", field.state.meta.errors) ? "error" : undefined}
                  value={field.state.value}
                  onChange={(e) => {
                    clearFieldError("changeNote");
                    field.handleChange(e.target.value);
                  }}
                />
                {getFieldError("changeNote", field.state.meta.errors) && (
                  <Text type="danger" style={{ fontSize: 12 }}>
                    {getFieldError("changeNote", field.state.meta.errors)}
                  </Text>
                )}
              </Flex>
            )}
          </form.Field>

          <Flex vertical gap={6}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: "var(--of-on-surface)",
              }}
            >
              Deliverable File
            </Text>
            <Upload
              maxCount={1}
              beforeUpload={handleBeforeUpload}
              onRemove={() => setSelectedFile(null)}
            >
              <AppButton variant="secondary" icon={<UploadOutlined />}>
                {selectedFile ? selectedFile.name : "Select File to Upload"}
              </AppButton>
            </Upload>
            {selectedFile ? (
              <Text type="secondary" style={{ fontSize: 12 }}>
                Selected file: <Text strong>{selectedFile.name}</Text>
              </Text>
            ) : null}
            {fieldErrors.file && (
              <Text type="danger" style={{ fontSize: 12 }}>
                {fieldErrors.file}
              </Text>
            )}
          </Flex>

          {!selectedFile && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: orbitflowSpacing.gutterSm,
              }}
            >
              <form.Field name="fileName">
                {(field) => (
                  <Flex vertical gap={4}>
                    <Input
                      placeholder="Or File Name (e.g. spec-v1.pdf)"
                      status={getFieldError("fileName", field.state.meta.errors) ? "error" : undefined}
                      value={field.state.value}
                      onChange={(e) => {
                        clearFieldError("fileName");
                        field.handleChange(e.target.value);
                      }}
                    />
                    {getFieldError("fileName", field.state.meta.errors) && (
                      <Text type="danger" style={{ fontSize: 12 }}>
                        {getFieldError("fileName", field.state.meta.errors)}
                      </Text>
                    )}
                  </Flex>
                )}
              </form.Field>
              <form.Field name="fileUrl">
                {(field) => (
                  <Flex vertical gap={4}>
                    <Input
                      placeholder="Or File URL (https://...)"
                      status={getFieldError("fileUrl", field.state.meta.errors) ? "error" : undefined}
                      value={field.state.value}
                      onChange={(e) => {
                        clearFieldError("fileUrl");
                        field.handleChange(e.target.value);
                      }}
                    />
                    {getFieldError("fileUrl", field.state.meta.errors) && (
                      <Text type="danger" style={{ fontSize: 12 }}>
                        {getFieldError("fileUrl", field.state.meta.errors)}
                      </Text>
                    )}
                  </Flex>
                )}
              </form.Field>
            </div>
          )}

          <Flex
            justify="end"
            gap={orbitflowSpacing.gutterSm}
            style={{
              paddingTop: orbitflowSpacing.gutterSm,
              borderTop: "1px solid var(--of-border-subtle)",
            }}
          >
            <AppButton variant="secondary" onClick={handleClose}>
              Cancel
            </AppButton>
            <form.Subscribe selector={(s) => [s.isSubmitting] as const}>
              {([isSubmitting]) => (
                <AppButton
                  variant="primary"
                  htmlType="submit"
                  loading={isSubmitting || submitMutation.isPending}
                >
                  Submit Deliverable
                </AppButton>
              )}
            </form.Subscribe>
          </Flex>
        </Flex>
      </form>
    </Modal>
  );
}
