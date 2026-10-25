import { inngest } from "../inngest/client.js";

/**
 * Enqueues a source processing job to run asynchronously via ingest.
 *
 * the worker runs extract -> chunks -> embed -> Pincone upsert
 *
 * @param input - Source and workspace ids for the processing worker
 * @returns Resolves when the event is accepted by Inngest
 */

export async function enqueueSourceProcessing(input: {
  sourceId: string;
  workspaceId: string;
}) {
  await inngest.send({
    name: "source/created",
    data: input,
  });
}
