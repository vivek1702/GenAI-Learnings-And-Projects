import type { Prisma } from "../generated/prisma/client.js";

import { enqueueArtifactGeneration } from "../lib/artifact-events.js";

import {
  createArtifactRecord,
  deleteArtifactRecord,
  findArtifactById,
  findArtifactByIdAndWorkspaceId,
  findArtifactsByWorkspaceId,
  updateArtifactRecord,
  type ArtifactRecord,
} from "../repository/artifact.repository.js";

import {
  NotFoundError,
  ValidationError,
  ConflictError,
} from "../types/app-error.js";

import {
  gatherSourceContext,
  generateArtifactContent,
} from "./artifact-generation.services.js";

import { getWorkspaceByIdForUser } from "./workspace.services.js";

import type { CreateArtifactInput } from "../validators/artifact.validator.js";

const ARTIFACT_TITLES: Record<CreateArtifactInput["type"], string> = {
  SUMMARY: "Summary",
  QUIZ: "Quiz",
  MINDMAP: "Mind Map",
  REPORT: "AI Report",
};

/**
 * Lists all learning artifacts in a workspace.
 * Verifies workspace ownership before fetching records.
 */
export async function listArtifactsForWorkspace(
  workspaceId: string,
  userId: string,
) {
  await getWorkspaceByIdForUser(workspaceId, userId);

  return findArtifactsByWorkspaceId(workspaceId);
}

/**
 * Loads a single artifact after verifying workspace ownership.
 */
export async function getArtifactForWorkspace(
  workspaceId: string,
  artifactId: string,
  userId: string,
) {
  await getWorkspaceByIdForUser(workspaceId, userId);

  const artifact = await findArtifactByIdAndWorkspaceId(
    artifactId,
    workspaceId,
  );

  if (!artifact) {
    throw new NotFoundError("Artifact not found");
  }

  return artifact;
}

/**
 * Creates a pending artifact and enqueues
 * background generation through Inngest.
 */
export async function createArtifactForWorkspace(
  workspaceId: string,
  userId: string,
  input: CreateArtifactInput,
) {
  // Verify workspace ownership.
  await getWorkspaceByIdForUser(workspaceId, userId);

  // Reject explicitly empty source selections.
  if (input.sourceIds?.length === 0) {
    throw new ValidationError(
      "Select at least one source to generate an artifact.",
    );
  }

  // Remove duplicate source IDs.
  const requestedSourceIds =
    input.sourceIds !== undefined ? [...new Set(input.sourceIds)] : undefined;

  // Gather available source context.
  const context = await gatherSourceContext(workspaceId, requestedSourceIds);

  // Create the initial artifact record.
  const artifact = await createArtifactRecord({
    workspaceId,
    type: input.type,

    title:
      input.title ||
      `${ARTIFACT_TITLES[input.type]} · ${new Date().toLocaleDateString("en-IN")}`,

    sourceIds: context.sourceIds,
    status: "PENDING",
  });

  try {
    // Dispatch the background generation event.
    await enqueueArtifactGeneration({
      artifactId: artifact.id,
      workspaceId,
    });

    return artifact;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to enqueue artifact generation";

    console.error(`Failed to enqueue artifact ${artifact.id}:`, error);

    // Preserve the artifact record and mark dispatch failure.
    await updateArtifactRecord(artifact.id, {
      status: "FAILED",
      metadata: {
        processingError: message,
        failedAt: new Date().toISOString(),
        failureStage: "ENQUEUE",
      },
    });

    throw error;
  }
}

/**
 * Deletes an artifact after verifying workspace ownership.
 * Active generation cannot be deleted through this API.
 */
export async function deleteArtifactForWorkspace(
  workspaceId: string,
  artifactId: string,
  userId: string,
) {
  const artifact = await getArtifactForWorkspace(
    workspaceId,
    artifactId,
    userId,
  );

  if (artifact.status === "PENDING" || artifact.status === "PROCESSING") {
    throw new ConflictError(
      "Cannot delete an artifact while generation is in progress.",
    );
  }

  await deleteArtifactRecord(artifactId);
}

/**
 * Runs the artifact generation pipeline.
 * Called asynchronously by the Inngest worker.
 */
export async function processArtifactById(artifactId: string) {
  const artifact = await findArtifactById(artifactId);

  if (!artifact) {
    throw new NotFoundError("Artifact not found");
  }

  // Avoid regenerating an already completed artifact.
  if (artifact.status === "READY") {
    return artifact;
  }

  await updateArtifactRecord(artifactId, {
    status: "PROCESSING",
  });

  try {
    // Prevent accidental fallback to all workspace sources.
    if (artifact.sourceIds.length === 0) {
      throw new ValidationError(
        "No sources are associated with this artifact.",
      );
    }

    // Gather the source content again for generation.
    const context = await gatherSourceContext(
      artifact.workspaceId,
      artifact.sourceIds,
    );

    // Generate content using the existing AI service.
    const content = await generateArtifactContent(artifact.type, context.text);

    // Persist the generated content.
    return await updateArtifactRecord(artifactId, {
      status: "READY",
      content: content as Prisma.InputJsonValue,

      metadata: {
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Artifact generation failed";

    console.error(`Failed to generate artifact ${artifactId}:`, error);

    await updateArtifactRecord(artifactId, {
      status: "FAILED",

      metadata: {
        processingError: message,
        failedAt: new Date().toISOString(),
        failureStage: "GENERATION",
      },
    });

    // Allow Inngest to handle retries.
    throw error;
  }
}

export type { ArtifactRecord };
