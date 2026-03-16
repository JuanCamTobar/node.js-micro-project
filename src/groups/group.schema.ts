import { object, string, enum as zenum } from "zod";

export const createGroupSchema: any = object({
  name: string({ error: "Group name is required" }).min(
    1,
    "Group name cannot be empty",
  ),
  description: string().optional(),
});

export const updateGroupSchema: any = object({
  name: string().min(1, "Group name cannot be empty").optional(),
  description: string().optional(),
});

export const addMemberSchema: any = object({
  userId: string({ error: "userId is required" }).min(1, "userId cannot be empty"),
  role: zenum(["group_admin", "member"]).optional(),
});