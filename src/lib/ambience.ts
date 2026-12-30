import { api } from "./api";
import { localEnabled } from "./local-enabled";
export async function soundtrack() {
  return (await localEnabled()) ? api<string>("/track") : "";
}
export function changeTrack(form: FormData) {
  return api<boolean>("/track", form);
}
