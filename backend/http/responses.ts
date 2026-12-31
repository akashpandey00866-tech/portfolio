import { InputError } from "../../src/lib/input-error.ts";
import { ZodError } from "zod";
export const json = (data: unknown) => Response.json(data);
export const problem = (status: number, error: string) =>
  Response.json({ error }, { status });
export const missing = () => problem(404, "Not found");
export class RequestTooLarge extends Error {}
export function failure(error: unknown) {
  if (error instanceof RequestTooLarge)
    return problem(413, "Request too large");
  if (error instanceof InputError || error instanceof ZodError)
    return problem(400, "Check the submitted fields");
  if (error instanceof Error && "code" in error && error.code === "ENOENT")
    return missing();
  console.error(
    "Local request failed",
    error instanceof Error ? error.name : "Unknown",
  );
  return problem(500, "Could not complete this request");
}
