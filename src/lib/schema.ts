import { z } from "zod";

export const CATEGORIES = ["bug", "new feature", "question", "complaint"] as const;
export const URGENCY_LEVELS = ["low", "medium", "high"] as const;

/** The data contract. Single source of truth for the TS type, the validator and the JSON schema sent to the LLM. */
export const AnalysisSchema = z.object({
  client_name: z.string().trim().min(1).describe("Client's name and company if given, e.g. 'Funke, Greenleaf Foods'. 'Unknown' if absent."),
  request_summary: z.string().trim().min(1).max(300).describe("One sentence summarising the main request."),
  category: z.enum(CATEGORIES).describe("Category of the MAIN (most business-critical) request."),
  urgency: z.object({
    level: z.enum(URGENCY_LEVELS),
    reason: z.string().trim().min(1).max(200).describe("One line explaining the level."),
  }),
  next_steps: z.array(z.string().trim().min(1)).min(2).max(3).describe("2-3 concrete actions for the delivery team."),
  secondary_requests: z.array(z.string().trim().min(1)).describe("Other, lower-priority asks in the email. Empty if none."),
});

export type Analysis = z.infer<typeof AnalysisSchema>;

/** JSON Schema for the provider's structured-output mode (minus the $schema meta key, which some APIs reject). */
export function analysisJsonSchema(): Record<string, unknown> {
  const schema = { ...(z.toJSONSchema(AnalysisSchema) as Record<string, unknown>) };
  delete schema.$schema;
  return schema;
}

export const AnalyseRequestSchema = z.object({
  email: z.string().trim().min(10, "Please paste an email (at least 10 characters).").max(20_000, "Email is too long (max 20,000 characters)."),
});
