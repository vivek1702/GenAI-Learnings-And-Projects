import { Router } from "express";
import { asyncHandler } from "../utils/async-handler.js";

import {
  listArtifacts,
  getArtifact,
  createArtifact,
  deleteArtifact,
} from "../controllers/artifact.controller.js";

export const artifactRoutes = Router({
  mergeParams: true,
});

// List all artifacts in a workspace
artifactRoutes.get("/", asyncHandler(listArtifacts));

// Create an artifact and queue AI generation
artifactRoutes.post("/", asyncHandler(createArtifact));

// Get a specific artifact
artifactRoutes.get("/:artifactId", asyncHandler(getArtifact));

// Delete an artifact
artifactRoutes.delete("/:artifactId", asyncHandler(deleteArtifact));
