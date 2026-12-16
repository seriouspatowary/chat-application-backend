export interface ChatRow {
  id: string;
  type: "direct" | "group";
  name: string | null;
  direct_chat_key: string | null;
  created_at: Date;
}

export interface UserIdRow {
  id: string;
}

export interface CreateChatResult {
  chatId: string;
  created: boolean;
}

export interface UserChatRow {
  id: string;
  type: "direct" | "group";
  name: string | null;
  created_at: Date;
  member_ids: string[];
}

export interface UserChatResponse {
  chatId: string;
  type: "direct" | "group";
  name: string | null;
  createdAt: string;
  memberIds: string[];
}


export type ChatMemberRole = "admin" | "member";

export interface GroupMember {
  userId: string;
  role: ChatMemberRole;
}

export interface CreateGroupResult {
  chatId: string;
  name: string;
  type: "group";
  createdBy: string;
  createdAt: string;
  members: GroupMember[];
}