/** Reading time at ~200 words per minute, never below 1. */
export function readingMinutes(body: string) {
  const wordCount = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(wordCount / 200));
}
