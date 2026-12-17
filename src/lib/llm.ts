import { GoogleGenAI, ThinkingLevel, type ThinkingConfig } from "@google/genai";
import { LlmError, MissingKeyError } from "./errors";

export type GenerateRequest = {
  system: string;
  user: string;
  /** When set, the model is asked for JSON matching this schema. */
  jsonSchema?: Record<string, unknown>;
};

/** Provider-agnostic LLM call. Business logic depends only on this type, so tests can pass a fake. */
export type Generate = (req: GenerateRequest) => Promise<string>;

/**
 * Tried in order. A model is skipped only on transient errors (overloaded / rate-limited),
 * which are common on the Gemini free tier. Override with GEMINI_MODELS="a,b".
 */
export const DEFAULT_MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash"];

/** Extraction needs little reasoning; minimal thinking cuts latency from ~30s to ~1s. */
function thinkingFor(model: string): ThinkingConfig {
  return model.startsWith("gemini-2") ? { thinkingBudget: 0 } : { thinkingLevel: ThinkingLevel.MINIMAL };
}

function isTransient(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String(e);
  return /\b(429|500|503|504)\b|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand/i.test(msg);
}

export function geminiGenerate(): Generate {
  // Strip a BOM / whitespace: pasted keys can carry them, and HTTP headers reject non-ASCII.
  const apiKey = process.env.GEMINI_API_KEY?.replace(/^﻿/, "").trim();
  if (!apiKey) throw new MissingKeyError();
  const models = (process.env.GEMINI_MODELS || DEFAULT_MODELS.join(",")).split(",").map((m) => m.trim()).filter(Boolean);
  const ai = new GoogleGenAI({ apiKey });

  return async ({ system, user, jsonSchema }) => {
    let lastError: unknown;
    for (const model of models) {
      try {
        const res = await ai.models.generateContent({
          model,
          contents: user,
          config: {
            systemInstruction: system,
            temperature: 0.2,
            thinkingConfig: thinkingFor(model),
            ...(jsonSchema ? { responseMimeType: "application/json", responseJsonSchema: jsonSchema } : {}),
          },
        });
        return res.text ?? "";
      } catch (e) {
        lastError = e;
        if (!isTransient(e)) break; // auth / bad request: another model won't help
        console.warn(`Gemini model ${model} unavailable, trying next.`);
      }
    }
    throw new LlmError(lastError);
  };
}

/**
 * Test hook for the invalid-output path: wraps a generator so the first N
 * calls return broken output. Used by the API's `simulate` option.
 */
export function withBrokenOutputs(inner: Generate, brokenCalls: number): Generate {
  let calls = 0;
  return async (req) => {
    calls += 1;
    if (calls <= brokenCalls) return '{"client_name": "Funke", "category": "urgent-ish"'; // truncated + wrong enum
    return inner(req);
  };
}
