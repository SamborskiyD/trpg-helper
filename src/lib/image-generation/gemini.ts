import "server-only";

import { detectMime } from "./detect-mime";
import { ImageGenerationError, type GeneratedImage } from "./types";

/**
 * Gemini image generation ("Nano Banana") over plain REST, via the Interactions API.
 * Docs: https://ai.google.dev/gemini-api/docs/image-generation
 *
 * Image models have NO free tier: the API key's project needs billing enabled.
 * Needs GEMINI_API_KEY. Optional GEMINI_IMAGE_MODEL overrides the default model.
 */
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
const API_REVISION = "2026-05-20";
const DEFAULT_MODEL = "gemini-nano-banana-2.1"; // cheapest tier at 1K, recommended for new projects
const TIMEOUT_MS = 90_000;
const MAX_BYTES = 2 * 1024 * 1024; // matches the storage bucket limit

/** Error codes documented at https://ai.google.dev/gemini-api/docs/api-errors */
const QUOTA_CODES = new Set(["rate_limit_exceeded", "quota_exceeded", "too_many_requests"]);
const AUTH_CODES = new Set(["authentication", "permission_denied"]);

/**
 * The docs show image blocks ({ type: "image", data }) inside steps[].content[] but never print the
 * raw JSON, so search for the block instead of hard-coding its position. Also accepts the older
 * `inlineData` shape and the SDK-style `output_image` field.
 */
function findImageData(node: unknown, depth = 0): string | null {
  if (depth > 8 || node === null || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findImageData(item, depth + 1);
      if (found) return found;
    }
    return null;
  }

  const record = node as Record<string, unknown>;
  if (record.type === "image" && typeof record.data === "string" && record.data) return record.data;

  for (const key of ["output_image", "inlineData", "inline_data"]) {
    const nested = record[key];
    if (nested && typeof nested === "object") {
      const data = (nested as Record<string, unknown>).data;
      if (typeof data === "string" && data) return data;
    }
  }

  for (const value of Object.values(record)) {
    const found = findImageData(value, depth + 1);
    if (found) return found;
  }
  return null;
}

type ErrorBody = { error?: { code?: unknown; message?: unknown } };

/**
 * Google answers a Free Tier key with a 429 whose message says "limit: 0 ... on Free Tier": image
 * models have no free quota at all. That is a billing problem, not a "try again later" one.
 */
function isFreeTierBlock(message: string): boolean {
  return /free tier/i.test(message) && /limit:\s*0\b/i.test(message);
}

function errorCodeFor(status: number, apiCode: string, message = ""): ImageGenerationError {
  if (status === 401 || status === 403 || AUTH_CODES.has(apiCode)) return new ImageGenerationError("not_configured");
  if (apiCode === "failed_precondition" || isFreeTierBlock(message)) return new ImageGenerationError("billing");
  if (status === 429 || QUOTA_CODES.has(apiCode)) return new ImageGenerationError("capacity");
  if (apiCode.startsWith("image_") || apiCode === "no_image" || apiCode.endsWith("_blocked") || apiCode === "prohibited_content" || apiCode === "recitation") {
    return new ImageGenerationError("blocked");
  }
  return new ImageGenerationError("failed");
}

export async function generateImage(prompt: string): Promise<GeneratedImage> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new ImageGenerationError("not_configured");

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
        "Api-Revision": API_REVISION,
      },
      body: JSON.stringify({
        model: process.env.GEMINI_IMAGE_MODEL || DEFAULT_MODEL,
        input: [{ type: "text", text: prompt }],
        response_format: { type: "image", mime_type: "image/jpeg", aspect_ratio: "1:1", image_size: "1K" },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch {
    throw new ImageGenerationError("failed");
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // Non-JSON body; handled below by status.
  }

  if (!response.ok) {
    const apiCode = String((body as ErrorBody | null)?.error?.code ?? "");
    const message = String((body as ErrorBody | null)?.error?.message ?? "");
    // Log status and code only: the message could echo request details.
    console.error("Image provider error", response.status, apiCode);
    throw errorCodeFor(response.status, apiCode, message);
  }

  // Some failures arrive as an error object inside a 200 response.
  const inlineCode = (body as ErrorBody | null)?.error?.code;
  if (typeof inlineCode === "string") {
    throw errorCodeFor(200, inlineCode, String((body as ErrorBody).error?.message ?? ""));
  }

  const encoded = findImageData(body);
  // A text-only answer (the model declined to draw) has no image block.
  if (!encoded) throw new ImageGenerationError("blocked");

  const bytes = Buffer.from(encoded, "base64");
  const mimeType = detectMime(bytes);
  if (!mimeType || bytes.length > MAX_BYTES) throw new ImageGenerationError("failed");

  return { bytes, mimeType };
}
