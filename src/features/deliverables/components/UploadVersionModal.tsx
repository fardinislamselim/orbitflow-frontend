"use client";

import { UploadOutlined } from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import { Alert, App, Flex, Input, Modal, Typography, Upload } from "antd";
import type { RcFile } from "antd/es/upload";
import { useState } from "react";
import { AppButton } from "@/components/ui";
import { orbitflowSpacing } from "@/theme/tokens";
import { useUploadVersionMutation } from "../hooks/use-deliverables";
import {
  type UploadVersionFormValues,
  uploadVersionSchema,
} from "../schemas/deliverables.schema";
import { parseFormErrors } from "../utils/field-errors";

const { Text } = Typography;

interface UploadVersionModalProps {
  deliverableId: string;
  deliverableTitle: string;
  open: boolean;
  onClose: () => void;
}

export function UploadVersionModal({
  deliverableId,
  deliverableTitle,
  open,
  onClose,
}: UploadVersionModalProps) {
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const uploadMutation = useUploadVersionMutation(deliverableId);

  const defaultValues: UploadVersionFormValues = {
    changeNote: "",
    fileUrl: "",
    fileName: "",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: uploadVersionSchema,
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
          if (value.changeNote.trim()) {
            formData.append("changeNote", value.changeNote.trim());
          }
          formData.append("file", selectedFile);
          await uploadMutation.mutateAsync(formData);
        } else {
          await uploadMutation.mutateAsync({
            ...(value.changeNote.trim() && {
              changeNote: value.changeNote.trim(),
            }),
            fileUrl: value.fileUrl.trim(),
            fileName: value.fileName.trim(),
          });
        }
        message.success("New version uploaded");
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
      title={`Submit New Version — ${deliverableTitle}`}
      footer={null}
      centered
      destroyOnHidden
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

          <form.Field name="changeNote">
            {(field) => (
              <Flex vertical gap={4}>
                <label
                  htmlFor="ver-note"
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "var(--of-on-surface)",
                  }}
                >
                  Change Note
                </label>
                <Input.TextArea
                  id="ver-note"
                  rows={2}
                  placeholder="Describe what changed in this version..."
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
              Version File
            </Text>
            <Upload
              maxCount={1}
              beforeUpload={handleBeforeUpload}
              onRemove={() => setSelectedFile(null)}
            >
              <AppButton variant="secondary" icon={<UploadOutlined />}>
                {selectedFile ? selectedFile.name : "Select File"}
              </AppButton>
            </Upload>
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
                      placeholder="Or File Name"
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
                  loading={isSubmitting || uploadMutation.isPending}
                >
                  Upload Version
                </AppButton>
              )}
            </form.Subscribe>
          </Flex>
        </Flex>
      </form>
    </Modal>
  );
}
