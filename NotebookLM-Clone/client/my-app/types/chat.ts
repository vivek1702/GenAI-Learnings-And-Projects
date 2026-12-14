import type { UIMessage } from "ai";
import type { ChatModel } from "./workspace";

// Conversation returned by the backend
export type Conversation = {
  id: string;
  workspaceId: string;
  title: string | null;
  summary: string | null;
  summaryMessageCount: number;
  summarizedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

// Supported message roles stored in PostgreSQL
export type MessageRole = "USER" | "ASSISTANT" | "SYSTEM";

// Supported workspace source types
export type CitationSourceType =
  | "PDF"
  | "WEBSITE"
  | "YOUTUBE"
  | "TEXT"
  | "MARKDOWN";

// Citation retrieved from workspace sources
export type WorkspaceCitation = {
  sourceId: string;
  sourceTitle: string;
  sourceType: CitationSourceType;
  chunkId: string;
  chunkIndex: number;
  page?: number;
  excerpt: string;
  score: number;
};

// Citation retrieved through Tavily web search
export type WebCitation = {
  sourceType: "WEB";
  sourceTitle: string;
  url: string;
  excerpt: string;
};

// Combined citation type
export type Citation = WorkspaceCitation | WebCitation;

// Persisted message returned by the backend
export type ChatMessage = {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  citations: Citation[] | null;
  createdAt: string;
};

// Request body for creating a conversation
export type CreateConversationInput = {
  title?: string;
};

// Request body for streaming an AI response
export type ChatRequest = {
  conversationId?: string;
  messages: UIMessage[];
  model?: ChatModel;
  webSearch?: boolean;
};

// Frontend chat settings
export type ChatSettings = {
  model: ChatModel;
  webSearch: boolean;
};

