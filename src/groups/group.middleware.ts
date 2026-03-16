import { NextFunction, Request, Response } from "express";
import { Group } from "./group.model";

export const isGroupAdmin = async (req: Request, res: Response, next: NextFunction) => {
  const requestingUser = (req as any).user;
  if (requestingUser.role === "admin") { next(); return; }

  const group = await Group.findById(req.params.id);
  if (!group) { res.status(404).json({ message: "Group not found" }); return; }

  const isAdmin = group.members.some(
    (m) => m.userId.toString() === requestingUser.id && m.role === "group_admin",
  );

  if (!isAdmin) { res.status(403).json({ message: "Require Group Admin Role" }); return; }
  next();
};

export const isMember = async (req: Request, res: Response, next: NextFunction) => {
  const requestingUser = (req as any).user;
  if (requestingUser.role === "admin") { next(); return; }

  const group = await Group.findById(req.params.id);
  if (!group) { res.status(404).json({ message: "Group not found" }); return; }

  const belongs = group.members.some((m) => m.userId.toString() === requestingUser.id);
  if (!belongs) { res.status(403).json({ message: "Require Group Member Role" }); return; }
  next();
};