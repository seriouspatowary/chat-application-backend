import {
  FieldValue,
  Timestamp,
} from "firebase-admin/firestore";

import { firestore } from "../config/firebase.js";

import type {
  MessageDocument,
  MessageResponse,
} from "../types/message.types.js";

import { FieldPath } from "firebase-admin/firestore";
import { AppError } from "../utils/AppError.js";

import type {
  GetMessagesResult,
} from "../types/message.types.js";

import type {
  ReadReceiptDocument,
  ReadReceiptResponse,
} from "../types/message.types.js";

import type {
  LastSeenDocument,
  LastSeenResponse,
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


export async function findMessages(
  chatId: string,
  limit: number,
  cursor?: string
): Promise<GetMessagesResult> {
  const collection = getMessagesCollection(chatId);

  let query = collection
    .orderBy("createdAt", "desc")
    .orderBy(FieldPath.documentId(), "desc");

  if (cursor) {
    const cursorDocument = await collection
      .doc(cursor)
      .get();

    if (!cursorDocument.exists) {
      throw new AppError("Invalid message cursor", 400);
    }

    query = query.startAfter(cursorDocument);
  }

  const snapshot = await query
    .limit(limit + 1)
    .get();

  const hasMore = snapshot.docs.length > limit;

  const documents = snapshot.docs.slice(0, limit);

  const nextCursor = hasMore
    ? documents.at(-1)?.id
    : undefined;

  const messages: MessageResponse[] = documents
    .map((doc) => {
      const data = doc.data() as MessageDocument;

      return {
        messageId: doc.id,
        chatId,
        senderId: data.senderId,
        text: data.isDeleted ? "" : data.text,
        createdAt: data.createdAt.toDate().toISOString(),
        updatedAt: data.updatedAt
          ? data.updatedAt.toDate().toISOString()
          : null,
        isDeleted: data.isDeleted,
      };
    })
    .reverse();

  return {
    messages,
    pagination: {
      limit,
      hasMore,
      ...(nextCursor !== undefined && {
        nextCursor,
      }),
    },
  };
}


export async function markMessageAsRead(
  chatId: string,
  messageId: string,
  userId: string
): Promise<ReadReceiptResponse> {
  const messageRef = getMessagesCollection(chatId)
    .doc(messageId);

  const receiptRef = messageRef
    .collection("readReceipts")
    .doc(userId);

  return firestore.runTransaction(async (transaction) => {
    const messageSnapshot = await transaction.get(messageRef);

    if (!messageSnapshot.exists) {
      throw new AppError("Message not found", 404);
    }

    const message = messageSnapshot.data() as MessageDocument;

    if (message.senderId === userId) {
        throw new AppError(
            "Sender cannot mark their own message as read",
            400
        );
        }

    if (message.isDeleted) {
      throw new AppError("Message has been deleted", 400);
    }

    const receiptSnapshot = await transaction.get(receiptRef);

    if (receiptSnapshot.exists) {
      const receipt =
        receiptSnapshot.data() as ReadReceiptDocument;

      return {
        chatId,
        messageId,
        userId,
        readAt: receipt.readAt.toDate().toISOString(),
        alreadyRead: true,
      };
    }

    const readAt = Timestamp.now();

    transaction.create(receiptRef, {
      userId,
      readAt,
    });

    return {
      chatId,
      messageId,
      userId,
      readAt: readAt.toDate().toISOString(),
      alreadyRead: false,
    };
  });
}


function isNewerMessage(
  incomingTimestamp: Timestamp,
  incomingMessageId: string,
  currentTimestamp: Timestamp,
  currentMessageId: string
): boolean {
  if (
    incomingTimestamp.seconds !== currentTimestamp.seconds
  ) {
    return (
      incomingTimestamp.seconds > currentTimestamp.seconds
    );
  }

  if (
    incomingTimestamp.nanoseconds !==
    currentTimestamp.nanoseconds
  ) {
    return (
      incomingTimestamp.nanoseconds >
      currentTimestamp.nanoseconds
    );
  }

  return incomingMessageId > currentMessageId;
}


export async function updateLastSeen(
  chatId: string,
  userId: string,
  messageId: string
): Promise<LastSeenResponse> {
  const messageRef = getMessagesCollection(chatId)
    .doc(messageId);

  const lastSeenRef = firestore
    .collection("chats")
    .doc(chatId)
    .collection("lastSeen")
    .doc(userId);

  return firestore.runTransaction(async (transaction) => {
    const messageSnapshot = await transaction.get(messageRef);

    if (!messageSnapshot.exists) {
      throw new AppError("Message not found", 404);
    }

    const message =
      messageSnapshot.data() as MessageDocument;

    if (message.isDeleted) {
      throw new AppError("Message has been deleted", 400);
    }

    const lastSeenSnapshot =
      await transaction.get(lastSeenRef);

    if (lastSeenSnapshot.exists) {
      const current =
        lastSeenSnapshot.data() as LastSeenDocument;

      const isNewer = isNewerMessage(
        message.createdAt,
        messageId,
        current.messageCreatedAt,
        current.messageId
      );

      if (!isNewer) {
        return {
          chatId,
          userId,
          messageId: current.messageId,
          messageCreatedAt: current.messageCreatedAt
            .toDate()
            .toISOString(),
          updatedAt: current.updatedAt
            .toDate()
            .toISOString(),
          updated: false,
        };
      }
    }

    const updatedAt = Timestamp.now();

    const lastSeen: LastSeenDocument = {
      userId,
      messageId,
      messageCreatedAt: message.createdAt,
      updatedAt,
    };

    transaction.set(lastSeenRef, lastSeen);

    return {
      chatId,
      userId,
      messageId,
      messageCreatedAt: message.createdAt
        .toDate()
        .toISOString(),
      updatedAt: updatedAt.toDate().toISOString(),
      updated: true,
    };
  });
}