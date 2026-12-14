import type { Request, Response } from "express";

import {
  listArtifactsForWorkspace,
  getArtifactForWorkspace,
  createArtifactForWorkspace,
  deleteArtifactForWorkspace,
} from "../services/artifact.services.js";

import { ValidationError } from "../types/app-error.js";
import { getZodFieldErrors } from "../utils/zod-error.js";

import { workspaceIdParamSchema } from "../validators/workspace.validator.js";

import {
  artifactIdParamSchema,
  createArtifactSchema,
} from "../validators/artifact.validator.js";

// ======================================================
// Request validation helpers
// ======================================================

function parseWorkspaceId(params: Request["params"]) {
  const parsed = workspaceIdParamSchema.safeParse(params);

  if (!parsed.success) {
    throw new ValidationError(
      "Invalid workspace id",
      getZodFieldErrors(parsed.error),
    );
  }

  return parsed.data;
}

function parseArtifactParams(params: Request["params"]) {
  const parsed = artifactIdParamSchema.safeParse(params);

  if (!parsed.success) {
    throw new ValidationError(
      "Invalid artifact parameters",
      getZodFieldErrors(parsed.error),
    );
  }

  return parsed.data;
}

function parseCreateArtifactBody(body: unknown) {
  const parsed = createArtifactSchema.safeParse(body);

  if (!parsed.success) {
    throw new ValidationError(
      "Validation failed",
      getZodFieldErrors(parsed.error),
    );
  }

  return parsed.data;
}

// ======================================================
// Artifact controllers
// ======================================================

/**
 * Lists all artifacts belonging to a workspace.
 */
export async function listArtifacts(req: Request, res: Response) {
  const { workspaceId } = parseWorkspaceId(req.params);

  const artifacts = await listArtifactsForWorkspace(
    workspaceId,
    req.session.user.id,
  );

  res.json(artifacts);
}

/**
 * Fetches a single artifact with its content and status.
 */
export async function getArtifact(req: Request, res: Response) {
  const { workspaceId, artifactId } = parseArtifactParams(req.params);

  const artifact = await getArtifactForWorkspace(
    workspaceId,
    artifactId,
    req.session.user.id,
  );

  res.json(artifact);
}

/**
 * Creates an artifact and queues background AI generation.
 */
export async function createArtifact(req: Request, res: Response) {
  const { workspaceId } = parseWorkspaceId(req.params);

  const input = parseCreateArtifactBody(req.body);

  const artifact = await createArtifactForWorkspace(
    workspaceId,
    req.session.user.id,
    input,
  );

  res.status(201).json(artifact);
}

/**
 * Deletes an artifact belonging to the workspace.
 */
export async function deleteArtifact(req: Request, res: Response) {
  const { workspaceId, artifactId } = parseArtifactParams(req.params);

  await deleteArtifactForWorkspace(
    workspaceId,
    artifactId,
    req.session.user.id,
  );

  res.status(204).end();
}
