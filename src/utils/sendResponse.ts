import type { Response } from "express";

export interface Pagination {
  limit: number;
  hasMore: boolean;
  nextCursor?: string;
}

export function sendResponse<T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T,
  pagination?: Pagination
): void {
  res.status(statusCode).json({
    success: statusCode >= 200 && statusCode < 300,
    message,
    ...(data !== undefined && { data }),
    ...(pagination !== undefined && { pagination }),
  });
}