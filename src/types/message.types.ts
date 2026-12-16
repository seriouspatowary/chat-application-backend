import type { Timestamp } from "firebase-admin/firestore";
import type { Pagination } from "../utils/sendResponse.js";

export interface GetMessagesResult {
  messages: MessageResponse[];
  pagination: Pagination;
}

export interface MessageDocument {
  senderId: string;
  text: string;
  createdAt: Timestamp;
  updatedAt: Timestamp | null;
  isDeleted: boolean;
  deletedAt?: Timestamp | null;
}



export interface MessageResponse {
  messageId: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string;
  updatedAt: string | null;
  isDeleted: boolean;
  deletedAt?: string | null;
}
export interface ChatAccessRow {
  chat_exists: boolean;
  is_member: boolean;
}


export interface ReadReceiptDocument {
  userId: string;
  readAt: Timestamp;
}

export interface ReadReceiptResponse {
  chatId: string;
  messageId: string;
  userId: string;
  readAt: string;
  alreadyRead: boolean;
}

export interface LastSeenDocument {
  userId: string;
  messageId: string;
  messageCreatedAt: Timestamp;
  updatedAt: Timestamp;
}

export interface LastSeenResponse {
  chatId: string;
  userId: string;
  messageId: string;
  messageCreatedAt: string;
  updatedAt: string;
  updated: boolean;
}

export interface DeleteMessageResult {
  chatId: string;
  messageId: string;
  isDeleted: boolean;
  deletedAt: string;
  alreadyDeleted: boolean;
}