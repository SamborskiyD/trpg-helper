export type ImageMimeType = "image/jpeg" | "image/png" | "image/webp";

export type GeneratedImage = { bytes: Buffer; mimeType: ImageMimeType };

export type ImageGenerationErrorCode =
  | "not_configured" // API key missing, invalid or not permitted
  | "billing" // the key's project can't generate images (e.g. billing not enabled)
  | "capacity" // quota or rate limit exceeded
  | "blocked" // the provider refused this prompt or produced no image
  | "failed"; // anything else (network, bad response, ...)

export class ImageGenerationError extends Error {
  constructor(readonly code: ImageGenerationErrorCode) {
    super(`Image generation failed: ${code}`);
    this.name = "ImageGenerationError";
  }
}
