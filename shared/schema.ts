import { z } from "zod";

export type ContextMode = "work" | "dating";

export interface PresenceAnalysis {
  vibeAnalysis: string;
  contextAlignment: string;
  coachingTips: string[];
  overallScore: number;
  archetype: string;
}

export interface FlaggedPhrase {
  phrase: string;
  reason: string;
  severity: "low" | "medium" | "high";
}

export interface RedFlagAnalysis {
  vibeScore: number;
  status: "SAFE" | "CAUTION" | "RED_FLAG";
  summary: string;
  flaggedPhrases: FlaggedPhrase[];
  patterns: string[];
}

export interface BoundaryResponse {
  tier1: {
    label: string;
    response: string;
    tone: string;
  };
  tier2: {
    label: string;
    response: string;
    tone: string;
  };
  tier3: {
    label: string;
    response: string;
    tone: string;
  };
}

export const analyzePresenceSchema = z.object({
  image: z.string().min(1, "Image is required"),
  context: z.string().min(1, "Context is required").max(500, "Context too long"),
});

export const detectFlagsSchema = z.object({
  message: z.string().min(1, "Message is required").max(1000, "Message too long"),
  contextMode: z.enum(["work", "dating"]),
});

export const generateResponseSchema = z.object({
  originalMessage: z.string().min(1).max(5000),
  flagAnalysis: z.object({
    vibeScore: z.number(),
    status: z.enum(["SAFE", "CAUTION", "RED_FLAG"]),
    summary: z.string(),
    flaggedPhrases: z.array(z.object({
      phrase: z.string(),
      reason: z.string(),
      severity: z.enum(["low", "medium", "high"]),
    })),
    patterns: z.array(z.string()),
  }),
  contextMode: z.enum(["work", "dating"]),
});

export type AnalyzePresenceInput = z.infer<typeof analyzePresenceSchema>;
export type DetectFlagsInput = z.infer<typeof detectFlagsSchema>;
export type GenerateResponseInput = z.infer<typeof generateResponseSchema>;
