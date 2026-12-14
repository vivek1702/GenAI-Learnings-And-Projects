import { RAG_MIN_SCORE, RAG_TOP_K } from "../ai-config.js";
import { embedTexts } from "../openai.js";
import { queryWorkspaceVectors } from "../pinecone.js";

export type RetrievedChunk = {
  sourceId: string;
  sourceTitle: string;
  sourceType: string;
  chunkId: string;
  chunkIndex: number;
  page?: number;
  text: string;
  score: number;
};

export async function retrieveWorkspaceContext(
  workspaceId: string,
  query: string,
): Promise<RetrievedChunk[]> {
  console.log("\n========== RAG DEBUG START ==========");
  console.log("Workspace ID:", workspaceId);
  console.log("User query:", query);
  console.log("RAG_TOP_K:", RAG_TOP_K);
  console.log("RAG_MIN_SCORE:", RAG_MIN_SCORE);

  const [embedding] = await embedTexts([query]);

  console.log("Embedding dimensions:", embedding.length);

  const matches = await queryWorkspaceVectors(
    workspaceId,
    embedding,
    RAG_TOP_K,
  );

  console.log("Total Pinecone matches:", matches.length);

  const chunks: RetrievedChunk[] = [];

  for (const match of matches) {
    const score = match.score ?? 0;

    console.log("\n--- Pinecone Match ---");
    console.log("Match ID:", match.id);
    console.log("Similarity score:", score);
    console.log("Metadata keys:", Object.keys(match.metadata ?? {}));
    console.log("Source title:", match.metadata?.sourceTitle);

    if (score < RAG_MIN_SCORE) {
      console.log("REJECTED: Similarity score below threshold");
      continue;
    }

    const metadata = match.metadata as Record<string, unknown> | undefined;

    if (
      !metadata ||
      typeof metadata.sourceId !== "string" ||
      typeof metadata.sourceTitle !== "string" ||
      typeof metadata.sourceType !== "string" ||
      typeof metadata.chunkId !== "string" ||
      typeof metadata.text !== "string"
    ) {
      console.log("REJECTED: Missing or invalid metadata");
      continue;
    }

    chunks.push({
      sourceId: metadata.sourceId,
      sourceTitle: metadata.sourceTitle,
      sourceType: metadata.sourceType,
      chunkId: metadata.chunkId,
      chunkIndex: Number(metadata.chunkIndex ?? 0),
      ...(typeof metadata.page === "number" ? { page: metadata.page } : {}),
      text: metadata.text,
      score,
    });

    console.log("ACCEPTED: Chunk added to RAG context");
  }

  console.log("\nTotal accepted chunks:", chunks.length);
  console.log("========== RAG DEBUG END ==========\n");

  return chunks;
}

export type UserMemoryContext = string;

export function buildChatSystemPrompt(input: {
  chunks: RetrievedChunk[];
  conversationSummary?: string | null;
  userMemories?: UserMemoryContext[];
  webSearchEnabled?: boolean;
}) {
  const sections: string[] = [
    "You are Saar Drishti, an AI-powered research and learning assistant that helps users understand, explore, and gain insights from their workspace sources.",
  ];

  if (input.webSearchEnabled) {
    sections.push(
      "You have access to a web_search tool for up-to-date information outside the workspace.",
      "Use it when the user asks about recent events or topics not covered by their sources.",
      "Cite web results inline using [W1], [W2], etc. matching the web result blocks.",
    );
  }

  if (input.userMemories?.length) {
    const memoryBlock = input.userMemories
      .map((memory) => `- ${memory}`)
      .join("\n");

    sections.push(
      "Known facts about this user (use when relevant):",
      memoryBlock,
    );
  }

  const summary = input.conversationSummary?.trim();
  if (summary) {
    sections.push("Earlier conversation summary:", summary);
  }

  if (input.chunks.length === 0) {
    sections.push(
      "No sufficiently relevant source context was retrieved for the current question.",
      "Do not assume that the workspace has no uploaded documents.",
      "Do not claim that a document upload failed.",
      input.webSearchEnabled
        ? "Use web search when appropriate and clearly distinguish web information from workspace sources."
        : "You may answer from general knowledge, but clearly state that the answer is not based on the uploaded sources.",
      "Do not invent citations.",
    );

    return sections.join("\n");
  }

  const context = input.chunks
    .map((chunk, index) => {
      const label = `[${index + 1}] ${chunk.sourceTitle} (${chunk.sourceType})${
        chunk.page ? `, page ${chunk.page}` : ""
      }`;
      return `${label}\n${chunk.text}`;
    })
    .join("\n\n");

  sections.push(
    "Use ONLY the retrieved context below when making factual claims about their materials.",
    "If the context is insufficient, say so clearly.",
    "Cite sources inline using [1], [2], etc. matching the numbered context blocks.",
    "Keep answers concise, accurate, and educational.",
    "",
    "Retrieved context:",
    context,
  );

  return sections.join("\n");
}
