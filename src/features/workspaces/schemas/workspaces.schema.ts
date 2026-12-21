import { z } from "zod";

export const workspaceFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Workspace name is required")
      .max(150, "Workspace name must be at most 150 characters"),
    description: z.string().trim().max(2000),
    type: z.enum(["INTERNAL", "CLIENT"]),
    monthlyRetainerHours: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "CLIENT") {
      const parsed = Number(data.monthlyRetainerHours);
      if (!data.monthlyRetainerHours || !Number.isFinite(parsed) || parsed <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["monthlyRetainerHours"],
          message: "Monthly retainer hours must be a positive number for CLIENT workspaces",
        });
      }
    }
  });

export type WorkspaceFormValues = z.infer<typeof workspaceFormSchema>;
