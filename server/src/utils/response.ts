import type { Response } from "express";

export type PageMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export function ok<T>(res: Response, data: T, meta?: PageMeta): void {
  res
    .status(200)
    .json(meta ? { success: true, data, meta } : { success: true, data });
}

export function created<T>(res: Response, data: T): void {
  res.status(201).json({ success: true, data });
}

export function noContent(res: Response): void {
  res.status(204).end();
}
