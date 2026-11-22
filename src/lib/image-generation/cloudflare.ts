import "server-only";

import { detectMime } from "./detect-mime";
import { ImageGenerationError, type GeneratedImage } from "./types";

/**
 * Cloudflare Workers AI — FLUX.1 [schnell]. Free allocation: 10,000 Neurons/day, shared by the whole
 * app (resets 00:00 UTC). https://developers.cloudflare.com/workers-ai/platform/pricing/
 *
 * Needs CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (token permissions: Workers AI Read + Edit).
 */
const MODEL = "@cf/black-forest-labs/flux-1-schnell";
const TIMEOUT_MS = 60_000;
const MAX_BYTES = 2 * 1024 * 1024; // matches the storage bucket limit

type CloudflareResponse = {
  result?: { image?: unknown };
  image?: unknown;
  errors?: { code?: number; message?: string }[];
};

/**
 * The docs say exceeding the free allocation "will fail with an error" but give no status or code,
 * so treat 429 and any message that talks about the allocation/quota as a capacity problem.
 */
function isOutOfAllocation(status: number, body: CloudflareResponse | null): boolean {
  if (status === 429) return true;
  const text = (body?.errors ?? []).map((e) => e.message ?? "").join(" ");
  return /neurons|allocation|daily|quota|rate limit/i.test(text);
}

export async function generateImage(prompt: string): Promise<GeneratedImage> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !token) throw new ImageGenerationError("not_configured");

  let response: Response;
  try {
    response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${MODEL}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, steps: 4 }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      },
    );
  } catch {
    throw new ImageGenerationError("failed");
  }

  let body: CloudflareResponse | null = null;
  try {
    body = (await response.json()) as CloudflareResponse;
  } catch {
    // Non-JSON error page; handled below by status.
  }

  if (!response.ok) {
    // Log status and error code only: messages could echo request details.
    console.error("Image provider error", response.status, body?.errors?.[0]?.code ?? "");
    if (response.status === 401 || response.status === 403) throw new ImageGenerationError("not_configured");
    if (isOutOfAllocation(response.status, body)) throw new ImageGenerationError("capacity");
    throw new ImageGenerationError("failed");
  }

  // The REST API wraps results in { result: {...} }; accept an unwrapped body as well.
  const encoded = body?.result?.image ?? body?.image;
  if (typeof encoded !== "string" || encoded.length === 0) throw new ImageGenerationError("failed");

  const bytes = Buffer.from(encoded, "base64");
  const mimeType = detectMime(bytes);
  if (!mimeType || bytes.length > MAX_BYTES) throw new ImageGenerationError("failed");

  return { bytes, mimeType };
}
