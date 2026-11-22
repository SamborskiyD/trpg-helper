import "server-only";

import { generateImage as cloudflare } from "./cloudflare";
import { generateImage as gemini } from "./gemini";
import type { GeneratedImage } from "./types";

/**
 * The only module the app imports for image generation.
 *
 * IMAGE_PROVIDER picks the backend: "cloudflare" (default, free daily allocation) or "gemini"
 * (paid). To add another provider, write `generateImage(prompt)` in a new file like cloudflare.ts
 * and register it here.
 */
export function generateImage(prompt: string): Promise<GeneratedImage> {
  return process.env.IMAGE_PROVIDER === "gemini" ? gemini(prompt) : cloudflare(prompt);
}

export {
  ImageGenerationError,
  type GeneratedImage,
  type ImageGenerationErrorCode,
  type ImageMimeType,
} from "./types";
