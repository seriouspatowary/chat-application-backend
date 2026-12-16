import {
  FieldValue,
  Timestamp,
} from "firebase-admin/firestore";

import { firestore } from "../config/firebase.js";

import type {
  MessageDocument,
  MessageResponse,
} from "../types/message.types.js";

export function getMessagesCollection(chatId: string) {
  return firestore
    .collection("chats")
    .doc(chatId)
    .collection("messages");
}

export async function insertMessage(
  chatId: string,
  senderId: string,
  text: string
): Promise<MessageResponse> {
  const messageRef = getMessagesCollection(chatId).doc();

  const writeResult = await messageRef.create({
    senderId,
    text,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: null,
    isDeleted: false,
  });

  const message: MessageDocument = {
    senderId,
    text,
    createdAt: writeResult.writeTime,
    updatedAt: null,
    isDeleted: false,
  };

  return {
    messageId: messageRef.id,
    chatId,
    senderId: message.senderId,
    text: message.text,
    createdAt: message.createdAt.toDate().toISOString(),
    updatedAt:
      message.updatedAt instanceof Timestamp
        ? message.updatedAt.toDate().toISOString()
        : null,
    isDeleted: message.isDeleted,
  };
}