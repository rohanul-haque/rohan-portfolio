/** Drops internal fields (_id, __v, singleton key, timestamps) from a lean singleton before it goes public. */
export function toPublicDoc<T extends Record<string, unknown>>(doc: T) {
  const { _id, __v, key, createdAt, updatedAt, ...rest } = doc as T & {
    _id?: unknown; __v?: unknown; key?: unknown; createdAt?: unknown; updatedAt?: unknown;
  };
  void _id; void __v; void key; void createdAt; void updatedAt;
  return rest as Omit<T, "_id" | "__v" | "key" | "createdAt" | "updatedAt">;
}
