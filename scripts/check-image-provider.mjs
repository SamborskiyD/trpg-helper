// Setup check for portrait generation: makes ONE real request to the configured provider and tells you
// what happened in plain words. Secrets are never printed.
//
//   node --env-file=.env scripts/check-image-provider.mjs
//
// Cloudflare (default): costs about 43 of your 10,000 free Neurons per day. It saves the image it
// receives to your temp folder so you can open it.

import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const provider = process.env.IMAGE_PROVIDER === "gemini" ? "gemini" : "cloudflare";
console.log(`Provider: ${provider}`);

if (provider !== "cloudflare") {
  console.log("This check only covers Cloudflare. For Gemini, set IMAGE_PROVIDER=cloudflare or remove it.");
  process.exit(1);
}

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
const token = process.env.CLOUDFLARE_API_TOKEN?.trim();

const problems = [];
if (!accountId) problems.push("CLOUDFLARE_ACCOUNT_ID is missing in .env");
else if (!/^[0-9a-f]{32}$/i.test(accountId)) problems.push("CLOUDFLARE_ACCOUNT_ID should be 32 letters/digits (hex) — check you copied the Account ID, not the token");
if (!token) problems.push("CLOUDFLARE_API_TOKEN is missing in .env");
if (problems.length) {
  console.log("\nNot ready:\n - " + problems.join("\n - "));
  process.exit(1);
}
console.log(`Account ID: ${accountId.slice(0, 4)}…${accountId.slice(-4)} (${accountId.length} chars)`);
console.log(`API token:  ${token.length} chars`);

const redact = (text) => String(text).split(token).join("<TOKEN>").split(accountId).join("<ACCOUNT_ID>");

let response;
try {
  response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: "whimsical storybook illustration of a tiny mouse adventurer, ink and watercolour, plain parchment background",
        steps: 4,
      }),
      signal: AbortSignal.timeout(60_000),
    },
  );
} catch (error) {
  console.log("\nCould not reach Cloudflare:", redact(error instanceof Error ? error.message : error));
  process.exit(1);
}

const raw = await response.text();
let body = null;
try { body = JSON.parse(raw); } catch { /* not JSON */ }
console.log(`\nHTTP ${response.status} ${response.statusText}`);

if (!response.ok) {
  const errors = (body?.errors ?? []).map((e) => `[${e.code}] ${redact(e.message)}`);
  console.log(errors.length ? errors.join("\n") : redact(raw).slice(0, 400));
  const hints = {
    400: "The request was rejected. If the message mentions the account ID, re-copy it.",
    401: "The API token is wrong, expired or was copied with extra characters.",
    403: "The token is valid but lacks permission. It needs Workers AI Read AND Edit, for this account.",
    404: "Account ID or model path not found. Re-copy the Account ID.",
    429: "Rate limited or out of today's free Neurons (resets 00:00 UTC).",
  };
  if (hints[response.status]) console.log("\nLikely cause:", hints[response.status]);
  process.exit(1);
}

const encoded = body?.result?.image ?? body?.image;
if (typeof encoded !== "string" || !encoded) {
  console.log("Cloudflare answered OK but the response had no image. Shape received:");
  console.log(redact(JSON.stringify(body, (k, v) => (typeof v === "string" && v.length > 200 ? `<${v.length} chars>` : v), 2)).slice(0, 800));
  process.exit(1);
}

const bytes = Buffer.from(encoded, "base64");
const type = bytes[0] === 0xff && bytes[1] === 0xd8 ? "jpg" : bytes.toString("ascii", 1, 4) === "PNG" ? "png" : "bin";
const file = join(tmpdir(), `portrait-check.${type}`);
writeFileSync(file, bytes);
console.log(`\nSuccess! Received a ${type.toUpperCase()} image, ${(bytes.length / 1024).toFixed(0)} KB.`);
console.log(`Saved to: ${file}`);
console.log("Open that file to see the result. Setup is complete.");
