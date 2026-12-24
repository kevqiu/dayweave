/**
 * What an unhandled error is allowed to say in the logs.
 *
 * An error message is written by whatever threw it, so it can quote anything
 * that was in the request. What could identify or impersonate somebody is cut
 * out before the line is written.
 */

const MAX_MESSAGE = 300;

export function safeMessage(error: Error): string {
  // A failed `req.json()` quotes the request body back in its message.
  if (error.name === "SyntaxError") return "(withheld: a parse error quotes its input)";

  return error.message
    .replace(/[^\s@"'<>]+(@|%40)[^\s@"'<>]+/gi, "[email]")
    .replace(/\b(bearer|basic)\s+\S+/gi, "$1 [redacted]")
    .replace(/\b(cookie|authorization|token|secret|password|code|state|key)(["']?\s*[=:]\s*)[^\s;&,]+/gi, "$1$2[redacted]")
    .replace(/\?[^\s"']+/g, "?[redacted]")
    .replace(/\/i\/[^\s/"'?#]+/g, "/i/[redacted]")
    .replace(/[A-Za-z0-9_-]{20,}/g, "[redacted]")
    .slice(0, MAX_MESSAGE);
}

/** The frames only: a stack's first lines repeat the message unredacted. */
export function stackFrames(error: Error): string[] {
  return (error.stack ?? "")
    .split("\n")
    .filter((line) => /^\s+at .+:\d+:\d+\)?$/.test(line))
    .slice(0, 8)
    .map((line) => line.trim());
}

export function logUnhandled(error: Error, method: string, route: string): void {
  console.error({
    event: "unhandled_error",
    method,
    route,
    name: error.name,
    message: safeMessage(error),
    stack: stackFrames(error),
  });
}
