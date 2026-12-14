"use client";

import { useState, type FormEvent } from "react";
import {
  FileText,
  Globe,
  Video,
  Type,
  FileCode,
  Plus,
  Loader2,
} from "lucide-react";

import {
  useCreateSource,
  useUploadPdf,
  useImportWebsite,
  useImportYoutube,
} from "@/hooks/use-sources";

import type { SourceType } from "@/types/source";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface AddSourceDialogProps {
  workspaceId: string;
}

const sourceOptions = [
  { type: "PDF", label: "PDF", icon: FileText },
  { type: "WEBSITE", label: "Website", icon: Globe },
  { type: "YOUTUBE", label: "YouTube", icon: Video },
  { type: "TEXT", label: "Text", icon: Type },
  { type: "MARKDOWN", label: "Markdown", icon: FileCode },
] as const;

export default function AddSourceDialog({ workspaceId }: AddSourceDialogProps) {
  const [open, setOpen] = useState(false);
  const [sourceType, setSourceType] = useState<SourceType>("PDF");

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const createSource = useCreateSource(workspaceId);
  const uploadPdf = useUploadPdf(workspaceId);
  const importWebsite = useImportWebsite(workspaceId);
  const importYoutube = useImportYoutube(workspaceId);

  const isSubmitting =
    createSource.isPending ||
    uploadPdf.isPending ||
    importWebsite.isPending ||
    importYoutube.isPending;

  const resetForm = () => {
    setSourceType("PDF");
    setTitle("");
    setUrl("");
    setContent("");
    setFile(null);
    setErrorMessage("");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage("");

    try {
      const optionalTitle = title.trim() || undefined;

      switch (sourceType) {
        case "PDF":
          if (!file) {
            throw new Error("Please select a PDF file.");
          }

          if (file.type !== "application/pdf") {
            throw new Error("Only PDF files are allowed.");
          }

          if (file.size > 10 * 1024 * 1024) {
            throw new Error("PDF must be 10 MB or smaller.");
          }

          await uploadPdf.mutateAsync({
            file,
            title: optionalTitle,
          });
          break;

        case "WEBSITE":
          if (!url.trim()) {
            throw new Error("Please enter a website URL.");
          }

          await importWebsite.mutateAsync({
            url: url.trim(),
            title: optionalTitle,
          });
          break;

        case "YOUTUBE":
          if (!url.trim()) {
            throw new Error("Please enter a YouTube URL.");
          }

          await importYoutube.mutateAsync({
            url: url.trim(),
            title: optionalTitle,
          });
          break;

        case "TEXT":
        case "MARKDOWN":
          if (!title.trim()) {
            throw new Error("Please enter a title.");
          }

          if (!content.trim()) {
            throw new Error("Please enter some content.");
          }

          await createSource.mutateAsync({
            type: sourceType,
            title: title.trim(),
            content: content.trim(),
          });
          break;
      }

      setOpen(false);
      resetForm();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to add source.",
      );
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isSubmitting) return;

        setOpen(nextOpen);

        if (!nextOpen) resetForm();
      }}
    >
      <DialogTrigger render={<Button variant="outline" className="w-full" />}>
        <Plus className="size-4" />
        Add Source
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add a Source</DialogTitle>
          <DialogDescription>
            Import content into your research notebook.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {sourceOptions.map((option) => {
            const Icon = option.icon;
            const selected = sourceType === option.type;

            return (
              <button
                key={option.type}
                type="button"
                onClick={() => {
                  setSourceType(option.type);
                  setErrorMessage("");
                }}
                disabled={isSubmitting}
                aria-pressed={selected}
                className={`flex flex-col items-center gap-2 rounded-lg border p-3 text-xs transition-colors ${
                  selected
                    ? "border-primary bg-primary/10 text-primary"
                    : "hover:bg-accent"
                }`}
              >
                <Icon className="size-5" />
                {option.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {sourceType === "PDF" && (
            <div className="space-y-2">
              <Label htmlFor="source-file">PDF File (maximum 10 MB)</Label>
              <Input
                id="source-file"
                type="file"
                accept="application/pdf,.pdf"
                required
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
            </div>
          )}

          {(sourceType === "WEBSITE" || sourceType === "YOUTUBE") && (
            <div className="space-y-2">
              <Label htmlFor="source-url">
                {sourceType === "WEBSITE" ? "Website URL" : "YouTube URL"}
              </Label>

              <Input
                id="source-url"
                type="url"
                placeholder={
                  sourceType === "WEBSITE"
                    ? "https://example.com/article"
                    : "https://www.youtube.com/watch?v=..."
                }
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                required
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="source-title">
              Title{" "}
              {sourceType === "TEXT" || sourceType === "MARKDOWN"
                ? "(required)"
                : "(optional)"}
            </Label>

            <Input
              id="source-title"
              placeholder="Enter source title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              required={sourceType === "TEXT" || sourceType === "MARKDOWN"}
            />
          </div>

          {(sourceType === "TEXT" || sourceType === "MARKDOWN") && (
            <div className="space-y-2">
              <Label htmlFor="source-content">Content</Label>

              <Textarea
                id="source-content"
                placeholder={
                  sourceType === "MARKDOWN"
                    ? "# My Research Notes"
                    : "Paste your text here..."
                }
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={7}
                required
              />
            </div>
          )}

          {errorMessage && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}

              {isSubmitting ? "Adding..." : "Add Source"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
