import assert from "node:assert/strict";
import worker from "./index.js";

for (const [path, type] of [
  ["/", "text/html"],
  ["/qr.svg", "image/svg+xml"],
  ["/pastry.webp", "image/webp"],
  ["/logo.webp", "image/webp"],
  ["/avatar/0.webp", "image/webp"],
  ["/space-riddle.mp3", "audio/mpeg"]
]) {
  const response = await worker.fetch(new Request("https://example.com" + path), {});
  assert.equal(response.status, 200, path);
  assert.ok(response.headers.get("content-type").startsWith(type), path);
}
console.log("Worker routes and assets OK");
