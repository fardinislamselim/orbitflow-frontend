import { z } from "zod";
import { PROJECT_STATUSES } from "../types/projects.types";

export const createProjectSchema = z
  .object({
    workspaceId: z.string().uuid("Please select a valid workspace"),
    name: z
      .string()
      .trim()
      .min(3, "Project name must be at least 3 characters")
      .max(200, "Project name must be at most 200 characters"),
    description: z
      .string()
      .trim()
      .max(5000, "Description must be at most 5000 characters"),
    status: z.enum(PROJECT_STATUSES),
    startDate: z.string().trim(),
    dueDate: z.string().trim(),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.dueDate) return true;
      return new Date(data.dueDate) >= new Date(data.startDate);
    },
    {
      message: "Due date cannot be before start date",
      path: ["dueDate"],
    },
  );

export type CreateProjectFormValues = z.infer<typeof createProjectSchema>;
