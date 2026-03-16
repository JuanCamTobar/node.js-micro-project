import { Router } from "express";
import { groupController } from "./group.controller";
import { auth, isAdmin } from "../auth/auth.middleware";
import { validateSchema } from "../global/validate.middleware";
import { createGroupSchema, updateGroupSchema, addMemberSchema } from "./group.schema";
import { isGroupAdmin, isMember } from "./group.middleware";

export const groupRouter = Router();

groupRouter.get("/", auth, isAdmin, groupController.getAll);

groupRouter.get("/my", auth, groupController.getMyGroups);

groupRouter.get("/:id", auth, isMember, groupController.getOne);

groupRouter.post("/", auth, validateSchema(createGroupSchema), groupController.create);

groupRouter.patch("/:id", auth, isGroupAdmin, validateSchema(updateGroupSchema), groupController.update);

groupRouter.delete("/:id", auth, isGroupAdmin, groupController.delete);

groupRouter.get("/:id/members", auth, isMember, groupController.getMembers);

groupRouter.post("/:id/members", auth, isGroupAdmin, validateSchema(addMemberSchema), groupController.addMember);

groupRouter.delete("/:id/members/:userId", auth, isGroupAdmin, groupController.removeMember);