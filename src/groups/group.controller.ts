import { Request, Response } from "express";
import { groupService } from "./group.service";
import { GroupInput, GroupUpdate, AddMemberInput } from "./group.interface";
import { GroupDocument } from "./group.model";

class GroupController {
  public async getAll(req: Request, res: Response) {
    try {
      const groups: GroupDocument[] = await groupService.getAll();
      res.json({ message: "OK", groups });
    } catch (error) {
      res.status(500).json(error);
    }
  }

  public async getMyGroups(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const groups = await groupService.findByMember(userId);
      res.json({ message: "OK", groups });
    } catch (error) {
      res.status(500).json(error);
    }
  }

  public async getOne(req: Request, res: Response) {
    try {
      const id = String(req.params.id ?? "");
      const group: GroupDocument | null = await groupService.findById(id);
      if (!group) {
        res.status(404).json({ message: "Group not found" });
        return;
      }
      res.json(group);
    } catch (error) {
      res.status(500).json(error);
    }
  }

  public async create(req: Request, res: Response) {
    try {
      const creatorId = (req as any).user.id;
      const group = await groupService.create(req.body as GroupInput, creatorId);
      res.status(201).json(group);
    } catch (error) {
      res.status(500).json(error);
    }
  }

  public async update(req: Request, res: Response) {
    try {
      const id: string = String(req.params.id ?? "");
      const group: GroupDocument | null = await groupService.update(id, req.body as GroupUpdate);
      if (!group) {
        res.status(404).json({ message: `Group with id ${id} not found` });
        return;
      }
      res.json(group);
    } catch (error) {
      res.status(500).json(error);
    }
  }

  public async delete(req: Request, res: Response) {
    try {
      const id: string = String(req.params.id ?? "");
      const group: GroupDocument | null = await groupService.delete(id);
      if (!group) {
        res.status(404).json({ message: `Group with id ${id} not found` });
        return;
      }
      res.json(group);
    } catch (error) {
      res.status(500).json(error);
    }
  }

  public async getMembers(req: Request, res: Response) {
    try {
      const id = String(req.params.id ?? "");
      const group: GroupDocument | null = await groupService.findById(id);
      if (!group) {
        res.status(404).json({ message: "Group not found" });
        return;
      }
      res.json(group.members);
    } catch (error) {
      res.status(500).json(error);
    }
  }

  public async addMember(req: Request, res: Response) {
    try {
      const id: string = String(req.params.id ?? "");
      const { userId, role }: AddMemberInput = req.body;
      const group: GroupDocument | null = await groupService.addMember(id, userId, role);
      if (!group) {
        res.status(404).json({ message: "Group not found" });
        return;
      }
      res.json(group);
    } catch (error) {
      if (error instanceof ReferenceError) {
        res.status(409).json({ message: (error as Error).message });
        return;
      }
      res.status(500).json(error);
    }
  }

  public async removeMember(req: Request, res: Response) {
    try {
      const id = String(req.params.id ?? "");
      const userId = String(req.params.userId ?? "");
      const group: GroupDocument | null = await groupService.removeMember(id, userId);
      if (!group) {
        res.status(404).json({ message: "Group not found" });
        return;
      }
      res.json(group);
    } catch (error) {
      if (error instanceof ReferenceError) {
        res.status(400).json({ message: (error as Error).message });
        return;
      }
      res.status(500).json(error);
    }
  }
}

export const groupController = new GroupController();