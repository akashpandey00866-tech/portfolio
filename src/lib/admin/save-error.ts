import { InputError } from "../input-error";
import { z } from "zod";
export function saveError(
  cause: unknown,
  area: string,
  field: string,
  databaseCode: string,
  action: FormDataEntryValue | null,
) {
  if (cause instanceof InputError)
    return "Check the file type, extension and size before uploading again.";
  let error = "Could not save. Check your fields and try again.";
  if (cause instanceof z.ZodError) {
    const issue = cause.issues[0];
    const key = String(issue.path[0] ?? field);
    error = ["source", "demo", "video_url", "url"].includes(key)
      ? "Use a full https:// address for " +
        key.replaceAll("_", " ") +
        ", or leave it empty."
      : key === "diagram"
        ? "Use one connection per line, like Browser -> API. You can also leave this blank."
        : "Check " + key.replaceAll("_", " ") + ". " + issue.message;
  } else if (cause instanceof Error && cause.message === "Invalid slug")
    error = "Enter an English project URL, for example school-portal.";
  else if (databaseCode) {
    console.error("Portfolio write failed", area, databaseCode);
    error =
      area !== "projects"
        ? "Database save failed (" +
          databaseCode +
          "). Check the entry and your admin permissions."
        : databaseCode === "23505"
          ? "That project URL or a related entry already exists. Use a different URL and remove duplicate entries."
          : databaseCode === "42501"
            ? "Publishing permission was denied. Check your admin account."
            : databaseCode === "PGRST202"
              ? "The project save function is missing. Check the Supabase migrations."
              : "The database could not save this project (" +
                databaseCode +
                ").";
  } else if (action === "delete")
    error = "Confirm deletion and remove linked files before deleting.";
  return error;
}
