import type { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/db.js";

export const sourceChunkSelelct = {
  id: true,
  sourceId: true,
  index: true,
  content: true,
  tokenCount: true,
  metadata: true,
  createdAt: true,
} as const;

export type SourceChunkRecord = Prisma.SourceChunkGetPayload<{
  select: typeof sourceChunkSelelct;
}>;

export type CreateSourceChunkData = {
  sourceId: string;
  index: number;
  content: string;
  tokenCount?: number | null;
  metadata?: Prisma.InputJsonValue;
};

export function deleteChunksBySourceId(sourceId: string) {
  return prisma.sourceChunk.deleteMany({
    where: { sourceId },
  });
}

export function createSourceChunks(chunks: CreateSourceChunkData[]) {
  if (chunks.length === 0) {
    return Promise.resolve([]);
  }

  return prisma.$transaction(
    chunks.map((chunk) =>
      prisma.sourceChunk.create({
        data: {
          sourceId: chunk.sourceId,
          index: chunk.index,
          content: chunk.content,
          tokenCount: chunk.tokenCount ?? null,
          ...(chunk.metadata !== undefined && { metadata: chunk.metadata }),
        },
        select: sourceChunkSelelct,
      }),
    ),
  );
}

export function findChunksBySourceId(sourceId: string) {
  return prisma.sourceChunk.findMany({
    where: { sourceId },
    select: sourceChunkSelelct,
    orderBy: { index: "asc" },
  });
}
