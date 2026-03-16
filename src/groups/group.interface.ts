export type GroupRole = "group_admin" | "member";

export interface GroupInput {
  name: string;
  description?: string;
}

export interface GroupUpdate {
  name?: string;
  description?: string;
}

export interface AddMemberInput {
  userId: string;
  role?: GroupRole;
}