import mongoose from 'mongoose';

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Standard soft-delete filter excluding logically removed records.
 * In MongoDB, `{ deletedAt: null }` matches both `deletedAt: null` and missing `deletedAt`.
 */
export const notDeleted = {
  deletedAt: null,
};

/**
 * Shared Mongoose schema definition for soft-deletable collections.
 */
export const softDeleteSchemaFields = {
  deletedAt: {
    type: Date,
    default: null,
    index: true,
  },
};

export function parsePagination(rawPage?: unknown, rawLimit?: unknown, maxLimit = 100): {
  page: number;
  limit: number;
  skip: number;
} {
  const page = Math.max(1, Number(rawPage) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number(rawLimit) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

export function formatPaginatedResult<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): PaginatedResult<T> {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

export function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Ensures bounded array lengths so documents stay well under BSON limits.
 */
export function boundArray<T>(items: T[], maxItems: number): T[] {
  if (!Array.isArray(items)) return [];
  return items.slice(0, maxItems);
}
