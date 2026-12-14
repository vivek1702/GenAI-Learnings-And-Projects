export type SourceType = "PDF" | "WEBSITE" | "YOUTUBE" | "TEXT" | "MARKDOWN";

export type SourceStatus = "PENDING" | "PROCESSING" | "READY" | "FAILED";

export interface Source {
  id: string;
  workspaceId: string;
  type: SourceType;
  title: string;
  content: string | null;
  url: string | null;
  status: SourceStatus;
  metadata: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface ListSourcesQuery {
  q?: string;
  type?: SourceType;
  status?: SourceStatus;
}

export type CreateSourceInput =
  | {
      type: "TEXT";
      title: string;
      content: string;
    }
  | {
      type: "MARKDOWN";
      title: string;
      content: string;
    };

export interface ImportWebsiteInput {
  url: string;
  title?: string;
}

export interface ImportYoutubeInput {
  url: string;
  title?: string;
}

export interface UploadPdfInput {
  file: File;
  title?: string;
}
