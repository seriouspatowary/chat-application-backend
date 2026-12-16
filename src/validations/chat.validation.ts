import { z } from "zod";

export const createChatSchema = z
  .object({
    userAId: z.uuid().transform((id) => id.toLowerCase()),
    userBId: z.uuid().transform((id) => id.toLowerCase()),
  })
  .strict()
  .refine(
    (data) => data.userAId !== data.userBId,
    {
      message: "Cannot create a chat with yourself",
      path: ["userBId"],
    }
  );

export type CreateChatInput = z.infer<
  typeof createChatSchema
>;

export const createGroupSchema = z
  .object({
    name: z.string().trim().min(1).max(100),

    createdBy: z.uuid().transform((id) => id.toLowerCase()),

    memberIds: z
      .array(
        z.uuid().transform((id) => id.toLowerCase())
      )
      .min(2)
      .max(99),
  })
  .strict()
  .superRefine((data, ctx) => {
    const uniqueMembers = new Set(data.memberIds);

    if (uniqueMembers.size !== data.memberIds.length) {
      ctx.addIssue({
        code: "custom",
        path: ["memberIds"],
        message: "Duplicate member IDs are not allowed",
      });
    }

    if (uniqueMembers.has(data.createdBy)) {
      ctx.addIssue({
        code: "custom",
        path: ["memberIds"],
        message: "Creator is automatically added to the group",
      });
    }
  });

export type CreateGroupInput = z.infer<
  typeof createGroupSchema
>;