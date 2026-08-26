import type { IdeaInput, IdeaResult } from "./types";

/**
 * Service abstraction for the AI idea generator.
 *
 * Phase 1: no AI backend is connected. `generateIdea` throws
 * `IdeaServiceNotConnectedError` so the UI can render an intentional
 * "engine not connected" state.
 *
 * Phase 2: implement this function against a real AI API (e.g. a
 * createServerFn calling the Lovable AI Gateway) without touching the UI.
 */
export class IdeaServiceNotConnectedError extends Error {
  constructor() {
    super("AI idea engine is not connected yet.");
    this.name = "IdeaServiceNotConnectedError";
  }
}

export async function generateIdea(_input: IdeaInput): Promise<IdeaResult> {
  // TODO(phase-2): call the real AI generation endpoint here.
  throw new IdeaServiceNotConnectedError();
}
