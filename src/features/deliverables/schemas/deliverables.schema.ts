import { z } from "zod";

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const submitDeliverableSchema = z.object({
  projectId: z
    .string()
    .trim()
    .refine((val) => uuidRegex.test(val), "Select a valid project"),
  title: z
    .string()
    .trim()
    .min(1, "Deliverable title is required")
    .max(200, "Title must be at most 200 characters"),
  description: z
    .string()
    .trim()
    .max(5000, "Description must be at most 5000 characters"),
  changeNote: z
    .string()
    .trim()
    .max(2000, "Submission notes must be at most 2000 characters"),
  fileUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^https:\/\/.+/.test(val),
      "File URL must start with https://",
    ),
  fileName: z
    .string()
    .trim()
    .max(255, "File name must be at most 255 characters"),
});

export type SubmitDeliverableFormValues = z.infer<
  typeof submitDeliverableSchema
>;

export const uploadVersionSchema = z.object({
  changeNote: z
    .string()
    .trim()
    .max(2000, "Change note must be at most 2000 characters"),
  fileUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^https:\/\/.+/.test(val),
      "File URL must start with https://",
    ),
  fileName: z
    .string()
    .trim()
    .max(255, "File name must be at most 255 characters"),
});

export type UploadVersionFormValues = z.infer<typeof uploadVersionSchema>;

export const requestChangesSchema = z.object({
  feedback: z
    .string()
    .trim()
    .min(1, "Feedback is required when requesting changes")
    .max(5000, "Feedback must be at most 5000 characters"),
});

export type RequestChangesFormValues = z.infer<typeof requestChangesSchema>;
