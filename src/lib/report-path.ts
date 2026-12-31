// Older databases only accept /, /privacy and project URLs. A double dash
// cannot occur in a real project slug. Encode only validated section names.
const prefix = "/projects/--section-";
export function legacyPage(page: string) {
  return page === "/" || page === "/privacy" || page.startsWith("/projects/")
    ? page
    : prefix + page.slice(1);
}
export function reportLabel(label: string) {
  return label.replaceAll(prefix, "/");
}
