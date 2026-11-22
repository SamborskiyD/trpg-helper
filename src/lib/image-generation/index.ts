import "server-only";

/**
 * The only module the app imports for image generation. Gemini is the provider.
 *
 * To switch providers, implement `generateImage(prompt)` in a new file (see gemini.ts) and
 * re-export it here; nothing else in the app needs to change.
 */
export { generateImage } from "./gemini";
export {
  ImageGenerationError,
  type GeneratedImage,
  type ImageGenerationErrorCode,
  type ImageMimeType,
} from "./types";
