import type { PresenceAnalysis, RedFlagAnalysis, BoundaryResponse } from "@shared/schema";

const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY;
const MINIMAX_BASE_URL = process.env.MINIMAX_BASE_URL || "https://api.minimax.io/v1";
const MINIMAX_VISION_MODEL = "MiniMax-Text-01";
const MINIMAX_TEXT_MODEL = process.env.MINIMAX_TEXT_MODEL || "MiniMax-M2.5";

async function callMiniMax(
  messages: Array<{ role: string; content: any }>,
  model?: string
): Promise<string> {
  if (!MINIMAX_API_KEY) throw new Error("MiniMax API key not configured");

  const res = await fetch(`${MINIMAX_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${MINIMAX_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model || MINIMAX_TEXT_MODEL,
      messages,
      max_tokens: 2000,
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("MiniMax API error:", res.status, text);
    throw new Error(`MiniMax API error: ${res.status}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("No response from MiniMax");
  return content;
}

function parseJSON<T>(text: string): T {
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const cleaned = jsonMatch ? jsonMatch[1].trim() : text.trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const braceMatch = cleaned.match(/\{[\s\S]*\}/);
    if (braceMatch) return JSON.parse(braceMatch[0]);
    throw new Error("Failed to parse AI response as JSON");
  }
}

export async function analyzePresenceImage(
  base64Image: string,
  context: string
): Promise<PresenceAnalysis> {
  const systemPrompt = `You are PRISM, an AI presence coach for women and non-binary professionals. Analyze the uploaded image holistically for OVERALL PRESENCE — this includes ALL of the following that are visible:

- Facial expression, smile, eye contact, energy, and warmth
- Body language, posture, and confidence signals
- Outfit, styling, colors, and accessories (if visible)
- Grooming, hair, makeup (if visible)
- Background and setting context
- Overall vibe and impression

IMPORTANT: Even if clothing is not fully visible (e.g., a close-up selfie or headshot), you MUST still provide a thorough analysis based on what IS visible — facial expression, energy, grooming, background, etc. Never give a zero or say "no image provided" if you can see a person. A face alone carries powerful presence signals.

Return a JSON object with these exact fields:
{
  "vibeAnalysis": "string - What the person's overall appearance and expression communicates. Be specific, encouraging, and comment on facial expression, energy, and any visible styling.",
  "contextAlignment": "string - How well the person's presence (expression, energy, look) matches the stated context/goal. Be constructive and specific.",
  "coachingTips": ["string array - 3-5 specific, actionable suggestions for improving presence, which can include expression, posture, styling, or confidence tips"],
  "overallScore": number (1-10, where 1 is poor alignment and 10 is perfect alignment with the context),
  "archetype": "string - A professional presence archetype (e.g., 'The Warm Connector', 'The Visionary Founder', 'The Approachable Expert')"
}
Return ONLY valid JSON, no markdown or explanation.`;

  let imageUrl = base64Image;
  if (!imageUrl.startsWith("data:")) {
    imageUrl = `data:image/jpeg;base64,${imageUrl}`;
  }

  const content = await callMiniMax(
    [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: { url: imageUrl },
          },
          {
            type: "text",
            text: `Context: ${context}\n\nAnalyze this person's overall presence based on everything visible in the image — facial expression, energy, body language, styling, grooming, and setting. Return JSON only.`,
          },
        ],
      },
    ],
    MINIMAX_VISION_MODEL
  );

  return parseJSON<PresenceAnalysis>(content);
}

export async function detectRedFlags(
  message: string,
  contextMode: "work" | "dating"
): Promise<RedFlagAnalysis> {
  const modeContext =
    contextMode === "work"
      ? "professional/workplace communication (LinkedIn DMs, work emails, recruiter messages, colleague interactions)"
      : "dating/personal communication (dating app messages, personal DMs, social media messages)";

  const systemPrompt = `You are PRISM's Protection AI, specializing in analyzing ${modeContext} for manipulation patterns and red flags. You protect women and non-binary professionals.

Analyze the provided message for patterns including:
- Love bombing / excessive flattery
- Urgency tactics / pressure
- Boundary violations
- Power dynamics exploitation
- Negging / backhanded compliments
- Quid pro quo hints
- Gaslighting language
- Guilt-tripping

Return ONLY a JSON object with these exact fields:
{
  "vibeScore": number (0-10, where 0 is completely safe and 10 is extremely dangerous),
  "status": "SAFE" | "CAUTION" | "RED_FLAG",
  "summary": "string - Brief analysis of the overall message tone and intent",
  "flaggedPhrases": [{"phrase": "exact quote", "reason": "why it's flagged", "severity": "low" | "medium" | "high"}],
  "patterns": ["string array - named manipulation patterns detected, e.g., 'Urgency Tactics', 'Love Bombing'"]
}

Rules for scoring:
- 0-3: SAFE
- 4-6: CAUTION
- 7-10: RED_FLAG

Return ONLY valid JSON.`;

  const content = await callMiniMax([
    { role: "system", content: systemPrompt },
    { role: "user", content: `Analyze this ${contextMode} message:\n\n"${message}"` },
  ]);

  return parseJSON<RedFlagAnalysis>(content);
}

export async function generateBoundaryResponses(
  originalMessage: string,
  flagAnalysis: RedFlagAnalysis,
  contextMode: "work" | "dating"
): Promise<BoundaryResponse> {
  const systemPrompt = `You are PRISM's Boundary Builder. Generate three tiered responses for a woman or non-binary professional to use in reply to a ${contextMode} message that has been flagged.

The original message had a vibe score of ${flagAnalysis.vibeScore}/10 (${flagAnalysis.status}).
Detected patterns: ${flagAnalysis.patterns.join(", ")}

Generate three responses:
1. Tier 1 "The Pivot" - Friendly redirection. Resets boundaries while maintaining the relationship. Professional and warm.
2. Tier 2 "Firm Boundary" - Clear, direct, non-negotiable statement. Assertive but not aggressive.
3. Tier 3 "The Shutdown" - Final message before blocking/reporting. No room for negotiation.

Return ONLY a JSON object:
{
  "tier1": {"label": "The Pivot", "response": "string", "tone": "Friendly redirection"},
  "tier2": {"label": "Firm Boundary", "response": "string", "tone": "Direct and clear"},
  "tier3": {"label": "The Shutdown", "response": "string", "tone": "Final and definitive"}
}

Return ONLY valid JSON.`;

  const content = await callMiniMax([
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: `Original message: "${originalMessage}"\n\nFlag summary: ${flagAnalysis.summary}\n\nGenerate three boundary responses.`,
    },
  ]);

  return parseJSON<BoundaryResponse>(content);
}
