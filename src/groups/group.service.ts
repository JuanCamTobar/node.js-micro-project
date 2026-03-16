import { Types } from "mongoose";
import { Group, GroupDocument } from "./group.model";
import { GroupInput, GroupUpdate, GroupRole } from "./group.interface";

class GroupService {
  public async getAll(): Promise<GroupDocument[]> {
    return await Group.find();
  }

  public async findById(groupId: string): Promise<GroupDocument | null> {
    return await Group.findById(groupId);
  }

  public async findByMember(userId: string): Promise<GroupDocument[]> {
    return await Group.find({ "members.userId": new Types.ObjectId(userId) });
  }

  public async findMembers(groupId: string): Promise<string[]> {
    const group = await this.findById(groupId);
    if (!group) throw new ReferenceError("Group not found");

    return group.members.map((m) => m.userId.toString());
  }

  public async create(input: GroupInput, creatorId: string): Promise<GroupDocument> {
    const creatorObjectId = new Types.ObjectId(creatorId);
    return await Group.create({
      ...input,
      createdBy: creatorObjectId,
      members: [{ userId: creatorObjectId, role: "group_admin" }],
    });
  }

  public async update(groupId: string, input: GroupUpdate): Promise<GroupDocument | null> {
    return await Group.findByIdAndUpdate(groupId, input, { new: true });
  }

  public async delete(groupId: string): Promise<GroupDocument | null> {
    return await Group.findByIdAndDelete(groupId);
  }

  public async addMember(groupId: string, userId: string, role: GroupRole = "member"): Promise<GroupDocument | null> {
    const group = await Group.findById(groupId);
    if (!group) return null;

    const alreadyMember = group.members.some((m) => m.userId.toString() === userId);
    if (alreadyMember) throw new ReferenceError("User is already a member of this group");

    group.members.push({ userId: new Types.ObjectId(userId), role });
    await group.save();
    return group;
  }

  public async removeMember(groupId: string, userId: string): Promise<GroupDocument | null> {
    const group = await Group.findById(groupId);
    if (!group) return null;

    if (group.createdBy.toString() === userId) {
      throw new ReferenceError("The group creator cannot be removed");
    }

    const before = group.members.length;
    group.members = group.members.filter((m) => m.userId.toString() !== userId);

    if (group.members.length === before) {
      throw new ReferenceError("User is not a member of this group");
    }

    await group.save();
    return group;
  }
}

export const groupService = new GroupService();