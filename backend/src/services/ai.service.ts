import { env } from "../config/env";

export type AiAnalysisResult = {
  speciesName: string;
  speciesLatin: string;
  kingdom: "plant" | "animal";
  confidence: number;
  phenophase: string;
  estimatedSizeCm: number | null;
  description: string;
};

const MOCK_RESULT: AiAnalysisResult = {
  speciesName: "Берёза повислая",
  speciesLatin: "Betula pendula",
  kingdom: "plant",
  confidence: 85,
  phenophase: "flowering_start",
  estimatedSizeCm: null,
  description: "Тестовый результат AI-анализа",
};

const SYSTEM_PROMPT =
  "Ты — полевой ассистент фенологических наблюдений Республики Саха (Якутия). " +
  "Ответ давай СТРОГО в JSON формате, без markdown-обёрток. " +
  'Формат: {"speciesName":"...", "speciesLatin":"...", "kingdom":"plant или animal", ' +
  '"confidence": число 0-100, "phenophase":"...", "estimatedSizeCm": число или null, "description":"..."}';

const DEFAULT_USER_PROMPT =
  "Определи вид организма на фото, фенофазу и дай краткое описание. " +
  "Если в кадре есть монета-масштаб, оцени размер растения/животного в сантиметрах.";

const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function validateResult(data: unknown): AiAnalysisResult {
  if (typeof data !== "object" || data === null) {
    throw new Error("AI returned non-object response");
  }

  const obj = data as Record<string, unknown>;

  if (typeof obj.speciesName !== "string" || obj.speciesName.length === 0) {
    throw new Error("AI result missing speciesName");
  }
  if (typeof obj.speciesLatin !== "string") {
    throw new Error("AI result missing speciesLatin");
  }
  if (obj.kingdom !== "plant" && obj.kingdom !== "animal") {
    throw new Error("AI result kingdom must be 'plant' or 'animal'");
  }
  if (typeof obj.confidence !== "number" || obj.confidence < 0 || obj.confidence > 100) {
    throw new Error("AI result confidence must be number 0-100");
  }
  if (typeof obj.phenophase !== "string") {
    throw new Error("AI result missing phenophase");
  }
  if (obj.estimatedSizeCm !== null && typeof obj.estimatedSizeCm !== "number") {
    throw new Error("AI result estimatedSizeCm must be number or null");
  }
  if (typeof obj.description !== "string") {
    throw new Error("AI result missing description");
  }

  return {
    speciesName: obj.speciesName,
    speciesLatin: obj.speciesLatin,
    kingdom: obj.kingdom,
    confidence: obj.confidence,
    phenophase: obj.phenophase,
    estimatedSizeCm: obj.estimatedSizeCm as number | null,
    description: obj.description,
  };
}

function extractJson(text: string): unknown {
  let cleaned = text.trim();

  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim();
  }

  return JSON.parse(cleaned);
}

async function mockProvider(_imageBase64: string, _mimeType: string, _prompt: string): Promise<AiAnalysisResult> {
  return { ...MOCK_RESULT };
}

async function geminiProvider(imageBase64: string, mimeType: string, prompt: string): Promise<AiAnalysisResult> {
  if (!env.AI_API_KEY) {
    throw new Error("AI_API_KEY is not configured");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.AI_MODEL}:generateContent?key=${env.AI_API_KEY}`;

  const body = {
    systemInstruction: {
      parts: [{ text: SYSTEM_PROMPT }],
    },
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.35,
      topP: 0.9,
      maxOutputTokens: 900,
    },
  };

  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      const canRetry = RETRYABLE_STATUSES.has(response.status) && attempt < maxAttempts;

      if (canRetry) {
        await sleep(500 * attempt);
        continue;
      }

      if (response.status === 503) {
        throw new Error(
          "Gemini сейчас перегружен. Попробуйте снова через 10-30 секунд или повторите анализ позже."
        );
      }

      throw new Error(`Gemini API error ${response.status}: ${errorText}`);
    }

    const json = await response.json();

    const candidate = json.candidates?.[0];
    if (!candidate) {
      throw new Error("Gemini returned no candidates");
    }

    const textPart = candidate.content?.parts?.[0]?.text;
    if (typeof textPart !== "string") {
      throw new Error("Gemini returned no text in response");
    }

    const parsed = extractJson(textPart);
    return validateResult(parsed);
  }

  throw new Error("Gemini API is temporarily unavailable");
}

function detectMimeType(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes(".png")) return "image/png";
  if (lower.includes(".webp")) return "image/webp";
  return "image/jpeg";
}

async function runProvider(
  imageBase64: string,
  mimeType: string,
  prompt: string
): Promise<AiAnalysisResult> {
  if (env.AI_PROVIDER === "gemini") {
    return geminiProvider(imageBase64, mimeType, prompt);
  }

  return mockProvider(imageBase64, mimeType, prompt);
}

export async function analyzeImageBuffer(
  imageBuffer: Buffer,
  mimeType: string,
  prompt?: string
): Promise<AiAnalysisResult> {
  const imageBase64 = imageBuffer.toString("base64");
  const userPrompt = prompt || DEFAULT_USER_PROMPT;

  return runProvider(imageBase64, mimeType, userPrompt);
}

export async function analyzeImage(imageUrl: string, prompt?: string): Promise<AiAnalysisResult> {
  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new Error(`Failed to download image: ${imageResponse.status}`);
  }

  const arrayBuffer = await imageResponse.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const imageBase64 = buffer.toString("base64");
  const mimeType = detectMimeType(imageUrl);
  const userPrompt = prompt || DEFAULT_USER_PROMPT;

  return runProvider(imageBase64, mimeType, userPrompt);
}
