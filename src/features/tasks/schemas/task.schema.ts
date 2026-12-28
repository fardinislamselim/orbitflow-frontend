import { z } from "zod";
import { TASK_PRIORITIES, TASK_STATUSES } from "../types/tasks.types";

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const taskStatusSchema = z.enum(TASK_STATUSES);
export const taskPrioritySchema = z.enum(TASK_PRIORITIES);

const optionalUuidSchema = z
  .string()
  .trim()
  .refine((val) => val === "" || uuidRegex.test(val), {
    message: "Must be a valid UUID",
  })
  .optional()
  .transform((val) => (val && val.length > 0 ? val : undefined));

const optionalDateStringSchema = z
  .string()
  .trim()
  .refine((val) => val === "" || !Number.isNaN(Date.parse(val)), {
    message: "Must be a valid date",
  });

export const createTaskSchema = z
  .object({
    projectId: z
      .string()
      .trim()
      .min(1, "Project ID is required")
      .refine((val) => uuidRegex.test(val), {
        message: "Project ID must be a valid UUID",
      }),
    title: z
      .string()
      .trim()
      .min(1, "Task title is required")
      .max(255, "Task title cannot exceed 255 characters"),
    description: z.string().trim().max(5000, "Description is too long"),
    status: taskStatusSchema,
    priority: taskPrioritySchema,
    assigneeId: optionalUuidSchema,
    startDate: optionalDateStringSchema,
    dueDate: optionalDateStringSchema,
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.dueDate) return true;
      return new Date(data.dueDate) >= new Date(data.startDate);
    },
    {
      message: "Due date cannot be earlier than start date",
      path: ["dueDate"],
    },
  );

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Task title is required")
      .max(255, "Task title cannot exceed 255 characters"),
    description: z.string().trim().max(5000, "Description is too long"),
    status: taskStatusSchema,
    priority: taskPrioritySchema,
    assigneeId: optionalUuidSchema,
    startDate: optionalDateStringSchema,
    dueDate: optionalDateStringSchema,
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.dueDate) return true;
      return new Date(data.dueDate) >= new Date(data.startDate);
    },
    {
      message: "Due date cannot be earlier than start date",
      path: ["dueDate"],
    },
  );

export const moveTaskSchema = z.object({
  status: taskStatusSchema,
  position: z.number().int().min(0, "Position cannot be negative"),
});

export const assignTaskSchema = z.object({
  assigneeId: z
    .string()
    .refine((val) => uuidRegex.test(val), {
      message: "Assignee ID must be a valid UUID",
    })
    .nullable(),
});

export const createSubTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Sub-task title is required")
    .max(255, "Sub-task title cannot exceed 255 characters"),
  description: z.string().trim().max(2000, "Description is too long"),
  assigneeId: optionalUuidSchema,
});

export const updateSubTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Sub-task title is required")
    .max(255, "Sub-task title cannot exceed 255 characters"),
  description: z.string().trim().max(2000, "Description is too long"),
  isCompleted: z.boolean(),
});

export const taskFilterSchema = z.object({
  projectId: optionalUuidSchema.optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assigneeId: optionalUuidSchema.optional(),
  search: z.string().trim().optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().max(100).optional(),
  sortBy: z
    .enum([
      "position",
      "createdAt",
      "updatedAt",
      "dueDate",
      "priority",
      "title",
    ])
    .optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

export type CreateTaskFormValues = z.infer<typeof createTaskSchema>;
export type UpdateTaskFormValues = z.infer<typeof updateTaskSchema>;
export type CreateSubTaskFormValues = z.infer<typeof createSubTaskSchema>;
export type UpdateSubTaskFormValues = z.infer<typeof updateSubTaskSchema>;
