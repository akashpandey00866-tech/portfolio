import { projectSlug } from "../project-slug.ts";

type ProjectName = { title: string; slug: string; custom: boolean };
type Edit = { type: "title" | "slug"; value: string } | { type: "blur" };

export function projectNameReducer(
  state: ProjectName,
  edit: Edit,
): ProjectName {
  switch (edit.type) {
    case "title":
      return {
        ...state,
        title: edit.value,
        slug: state.custom ? state.slug : projectSlug(edit.value),
      };
    case "slug":
      return { ...state, slug: edit.value, custom: Boolean(edit.value.trim()) };
    case "blur":
      return {
        ...state,
        slug: projectSlug(state.slug) || projectSlug(state.title),
      };
  }
}
