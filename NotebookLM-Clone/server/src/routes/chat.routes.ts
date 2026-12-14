import { Router } from "express";
import { asyncHandler } from "../utils/async-handler.js";

import {
  createConversation,
  listConversations,
  getConversationMessages,
  deleteConversation,
  sendMessage,
} from "../controllers/chat.controller.js";

export const chatRoutes = Router({ mergeParams: true });

// List all conversations
chatRoutes.get("/", asyncHandler(listConversations));

// Create a new conversation
chatRoutes.post("/", asyncHandler(createConversation));

// Send a message and stream AI response
chatRoutes.post("/messages", asyncHandler(sendMessage));

// Get conversation message history
chatRoutes.get(
  "/:conversationId/messages",
  asyncHandler(getConversationMessages),
);

// Delete a conversation
chatRoutes.delete("/:conversationId", asyncHandler(deleteConversation));
