/** Typed failures, so the API layer can map each to a status code and a friendly message. */

export class MissingKeyError extends Error {
  readonly code = "missing_key";
  constructor() {
    super("GEMINI_API_KEY is not configured on the server.");
  }
}

export class LlmError extends Error {
  readonly code = "llm_unavailable";
  constructor(cause: unknown) {
    super(`The AI service failed: ${cause instanceof Error ? cause.message : String(cause)}`);
  }
}

export class InvalidOutputError extends Error {
  readonly code = "invalid_output";
  constructor(readonly details: string) {
    super("The AI returned an invalid result twice.");
  }
}
