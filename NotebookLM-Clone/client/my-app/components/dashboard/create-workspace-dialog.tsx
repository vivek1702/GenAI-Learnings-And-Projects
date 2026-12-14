"use client";

import { useState } from "react";
import { Plus, Loader2 } from "lucide-react";

import { useCreateWorkspace } from "@/hooks/use-workspaces";
import type { ChatModel } from "@/types/workspace";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function CreateWorkspaceDialog() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("📚");
  const [defaultModel, setDefaultModel] = useState<ChatModel>("gpt-4o-mini");

  const createWorkspace = useCreateWorkspace();

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setIcon("📚");
    setDefaultModel("gpt-4o-mini");
    createWorkspace.reset();
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!title.trim()) return;

    try {
      await createWorkspace.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        icon: icon.trim(),
        defaultModel,
      });

      setOpen(false);
      resetForm();
    } catch (error) {
      console.error("Failed to create workspace:", error);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) resetForm();
      }}
    >
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" />
        New Notebook
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a Notebook</DialogTitle>
          <DialogDescription>
            Organize your research, documents, and AI conversations.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="workspace-title">Title</Label>
            <Input
              id="workspace-title"
              placeholder="e.g. Machine Learning Research"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="workspace-description">Description</Label>
            <Textarea
              id="workspace-description"
              placeholder="What will you research?"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={500}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="workspace-icon">Icon</Label>
            <Input
              id="workspace-icon"
              placeholder="📚"
              value={icon}
              onChange={(event) => setIcon(event.target.value)}
              maxLength={8}
              className="w-24"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="workspace-model">Default AI Model</Label>

            <select
              id="workspace-model"
              value={defaultModel}
              onChange={(event) =>
                setDefaultModel(event.target.value as ChatModel)
              }
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
            >
              <option value="gpt-4o-mini">GPT-4o Mini</option>
              <option value="gpt-4o">GPT-4o</option>
            </select>
          </div>

          {createWorkspace.isError && (
            <p className="text-sm text-destructive">
              {createWorkspace.error.message}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={createWorkspace.isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={createWorkspace.isPending || !title.trim()}
            >
              {createWorkspace.isPending && (
                <Loader2 className="size-4 animate-spin" />
              )}
              Create Notebook
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
