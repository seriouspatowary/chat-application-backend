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

import type {
  DeleteMessageResult,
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
    deletedAt: null,
  });

  return mapMessageResponse(
    chatId,
    messageRef.id,
    {
      senderId,
      text,
      createdAt: writeResult.writeTime,
      updatedAt: null,
      isDeleted: false,
      deletedAt: null,
    }
  );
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


function mapMessageResponse(
  chatId: string,
  messageId: string,
  message: MessageDocument
): MessageResponse {
  return {
    chatId,
    messageId,
    senderId: message.senderId,
    text: message.isDeleted ? "" : message.text,
    createdAt: message.createdAt.toDate().toISOString(),
    updatedAt: message.updatedAt
      ? message.updatedAt.toDate().toISOString()
      : null,
    isDeleted: message.isDeleted,
    deletedAt: message.deletedAt
      ? message.deletedAt.toDate().toISOString()
      : null,
  };
}


function ensureMessageOwnership(
  message: MessageDocument,
  senderId: string
): void {
  if (message.senderId !== senderId) {
    throw new AppError(
      "Only the original sender can modify this message",
      403
    );
  }
}

export async function editMessage(
  chatId: string,
  messageId: string,
  senderId: string,
  text: string
): Promise<MessageResponse> {
  const messageRef = getMessagesCollection(chatId)
    .doc(messageId);

  return firestore.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(messageRef);

    if (!snapshot.exists) {
      throw new AppError("Message not found", 404);
    }

    const message = snapshot.data() as MessageDocument;

    ensureMessageOwnership(message, senderId);

    if (message.isDeleted) {
      throw new AppError(
        "Deleted messages cannot be edited",
        400
      );
    }

    if (message.text === text) {
      return mapMessageResponse(
        chatId,
        messageId,
        message
      );
    }

    const updatedAt = Timestamp.now();

    transaction.update(messageRef, {
      text,
      updatedAt,
    });

    return mapMessageResponse(
      chatId,
      messageId,
      {
        ...message,
        text,
        updatedAt,
      }
    );
  });
}


export async function deleteMessage(
  chatId: string,
  messageId: string,
  senderId: string
): Promise<DeleteMessageResult> {
  const messageRef = getMessagesCollection(chatId)
    .doc(messageId);

  return firestore.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(messageRef);

    if (!snapshot.exists) {
      throw new AppError("Message not found", 404);
    }

    const message = snapshot.data() as MessageDocument;

    ensureMessageOwnership(message, senderId);

    if (message.isDeleted) {
      const deletedAt = message.deletedAt;

      if (!deletedAt) {
        throw new AppError(
          "Message deletion timestamp is missing",
          500
        );
      }

      return {
        chatId,
        messageId,
        isDeleted: true,
        deletedAt: deletedAt.toDate().toISOString(),
        alreadyDeleted: true,
      };
    }

    const deletedAt = Timestamp.now();

    transaction.update(messageRef, {
      text: "",
      isDeleted: true,
      deletedAt,
    });

    return {
      chatId,
      messageId,
      isDeleted: true,
      deletedAt: deletedAt.toDate().toISOString(),
      alreadyDeleted: false,
    };
  });
}