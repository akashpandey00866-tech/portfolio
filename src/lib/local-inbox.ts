import { api } from "./api";
import type { inquiry } from "./validation";
type Message = typeof inquiry._output;
export function receiveLocal(data: Message) {
  const form = new FormData();
  for (const [k, v] of Object.entries(data)) form.set(k, v);
  return api<boolean>("/inquiry", form);
}
export function inbox() {
  return api<(Message & { file: string })[]>("/inbox");
}
