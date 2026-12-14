export type ChatModel = "gpt-4o-mini" | "gpt-4o";

export interface Workspace {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  defaultModel: ChatModel;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWorkspaceInput {
  title: string;
  description?: string;
  icon?: string;
  defaultModel?: ChatModel;
}

export type UpdateWorkspaceInput = Partial<CreateWorkspaceInput>;
