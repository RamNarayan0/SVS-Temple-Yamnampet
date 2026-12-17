import { Response } from 'express';
import { ApiResponse } from '../types/index.js';

export function sendSuccess<T>(
  res: Response,
  data: T,
  messageOrStatusCode?: string | number,
  statusCode = 200
): void {
  let message: string | undefined;
  let code = statusCode;

  if (typeof messageOrStatusCode === 'number') {
    code = messageOrStatusCode;
  } else if (typeof messageOrStatusCode === 'string') {
    message = messageOrStatusCode;
  }

  const response: ApiResponse<T> = { success: true, data, message };
  res.status(code).json(response);
}

export function sendError(res: Response, code: string, message: string, statusCode = 400): void {
  const response: ApiResponse = { success: false, error: { code, message } };
  res.status(statusCode).json(response);
}

export function sendPaginated<T>(
  res: Response,
  data: T[],
  page: number,
  limit: number,
  total: number,
  message?: string
): void {
  const response: ApiResponse<T[]> = {
    success: true,
    data,
    message,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
  res.status(200).json(response);
}