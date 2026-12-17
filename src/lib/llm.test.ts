import { afterEach, describe, expect, it, vi } from "vitest";
import { geminiGenerate } from "./llm";
import { MissingKeyError } from "./errors";

describe("geminiGenerate", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("throws MissingKeyError when the key is missing or blank", () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(() => geminiGenerate()).toThrow(MissingKeyError);
    vi.stubEnv("GEMINI_API_KEY", "﻿  ");
    expect(() => geminiGenerate()).toThrow(MissingKeyError);
  });
});
