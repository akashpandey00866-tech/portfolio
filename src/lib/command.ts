export const OPEN_COMMAND_EVENT = "nexora:open-command";

export function openCommandPalette() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_COMMAND_EVENT));
}
