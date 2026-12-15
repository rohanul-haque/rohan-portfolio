import type { PageMeta } from "@/utils/response";
import type { Model, QueryFilter } from "mongoose";

export type PaginateOptions = {
  page?: number;
  limit?: number;
  sort?: Record<string, 1 | -1>;
  select?: string;
};

export async function paginate<T>(
  model: Model<T>,
  filter: QueryFilter<T>,
  {
    page = 1,
    limit = 12,
    sort = { createdAt: -1 },
    select,
  }: PaginateOptions = {},
): Promise<{ items: T[]; meta: PageMeta }> {
  let query = model
    .find(filter)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit);
  if (select) query = query.select(select);
  const [items, total] = await Promise.all([
    query.lean<T[]>(),
    model.countDocuments(filter),
  ]);
  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}
