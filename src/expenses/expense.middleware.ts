import { NextFunction, Request, Response } from "express";
import { Group } from "../groups/group.model";
import { ExpenseModel, CategoryModel } from "./expense.model";



const resolveGroupId = async (req: Request): Promise<string | undefined> => {
  const fromParams = (req.params as any).groupId;
  const fromBody = req.body?.groupId;
  if (fromParams) return fromParams;
  if (fromBody) return fromBody;

  const expenseId = (req.params as any).expenseId;
  if (expenseId) {
    const expense = await ExpenseModel.findById(expenseId).select("groupId");
    if (expense) return expense.groupId;
  }

  const categoryId = (req.params as any).categoryId;
  if (categoryId) {
    const category = await CategoryModel.findById(categoryId).select("groupId");
    if (category) return category.groupId;
  }

  return undefined;
};

export const isGroupAdmin = async (req: Request, res: Response, next: NextFunction) => {
  const requestingUser = (req as any).user;
  if (!requestingUser) {
    res.status(401).json({ message: "User not authenticated" });
    return;
  }
  if (requestingUser.role === "admin") { next(); return; }

  const groupId = await resolveGroupId(req);
  if (!groupId) {
    res.status(400).json({ message: "groupId is required" });
    return;
  }
  const group = await Group.findById(groupId);
  if (!group) { res.status(404).json({ message: "Group not found" }); return; }

  const isAdmin = group.members.some(
    (m) => m.userId.toString() === requestingUser.id && m.role === "group_admin",
  );

  if (!isAdmin) { res.status(403).json({ message: "Require Group Admin Role" }); return; }
  next();
};

export const isMember = async (req: Request, res: Response, next: NextFunction) => {
  const requestingUser = (req as any).user;
  if (!requestingUser) {
    res.status(401).json({ message: "User not authenticated" });
    return;
  }
  if (requestingUser.role === "admin") { next(); return; }

  const groupId = await resolveGroupId(req);
  if (!groupId) {
    res.status(400).json({ message: "groupId is required" });
    return;
  }
  const group = await Group.findById(groupId);
  if (!group) { res.status(404).json({ message: "Group not found" }); return; }

  const belongs = group.members.some((m) => m.userId.toString() === requestingUser.id);
  if (!belongs) { res.status(403).json({ message: "Require Group Member Role" }); return; }
  next();
};

export const validateTotalValue = async (req: Request, res: Response, next: NextFunction) => {
  const { amount, splitType, splitDetails } = req.body;

  if (splitType === "EQUAL") {
    next();
    return;
  }

  if (!Array.isArray(splitDetails) || splitDetails.length === 0) {
    res.status(400).json({ message: "splitDetails is required when splitType is not EQUAL" });
    return;
  }

  const totalSplit = splitDetails.reduce((sum: number, detail: any) => sum + (detail?.amount ?? 0), 0);

  if (splitType === "PERCENTAGE") {
    if (totalSplit !== amount) {
      res.status(400).json({ message: "The sum of split amounts does not match the total amount" });
      return;
    }
  }

  next();
};

export const validateUsersInGroup = async (req: Request, res: Response, next: NextFunction) => {
  const { paidBy, splitDetails } = req.body;
  const groupId = await resolveGroupId(req);

  if (!groupId) {
    res.status(400).json({ message: "groupId is required" });
    return;
  }

  const group = await Group.findById(groupId);
  if (!group) {
    res.status(404).json({ message: "Group not found" });
    return;
  }

  const memberIds = group.members.map(m => m.userId.toString());

  if (!memberIds.includes(paidBy)) {
    res.status(400).json({ message: "paidBy user is not a member of the group" });
    return;
  }

  if (splitDetails && Array.isArray(splitDetails)) {
    for (const detail of splitDetails) {
      if (!memberIds.includes(detail.userId)) {
        res.status(400).json({ message: `User ${detail.userId} in splitDetails is not a member of the group` });
        return;
      }
    }
  }

  next();
};
