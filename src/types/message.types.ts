import type { Timestamp } from "firebase-admin/firestore";

export interface MessageDocument {
  senderId: string;
  text: string;
  createdAt: Timestamp;
  updatedAt: Timestamp | null;
  isDeleted: boolean;
}

export interface MessageResponse {
  messageId: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string;
  updatedAt: string | null;
  isDeleted: boolean;
}

export interface ChatAccessRow {
  chat_exists: boolean;
  is_member: boolean;
}